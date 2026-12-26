
import mongoose, { Types } from "mongoose";

import { Listing } from "../listing/listing.model.js";
import { Booking } from "../booking/booking.model.js";
import { Report } from "../report/report.model.js";
import { Review } from "../review/review.model.js";
import { Notification } from "../notification/notification.model.js";
import { Wishlist } from "../wishlist/wishlist.model.js";

import {
  AdminActivityLog,
  PlatformSettings,
} from "./admin.model.js";

import AppError from "../../utils/AppError.js";
import type { IAuthUser } from "../auth/auth.interface.js";
import { User } from "../users/user.model.js";
import { VisitRequest } from "../visit-request/visitRequest.model.js";

type Query = Record<string, any>;

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validateId = (id: string, field = "ID") => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, `Invalid ${field}`);
  }
};

const objectId = (id: string) => new Types.ObjectId(id);

const pagination = (query: Query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const paginatedResult = async (
  model: any,
  filter: Query,
  query: Query,
  populate: any[] = [],
  select?: string,
) => {
  const { page, limit, skip } = pagination(query);

  let dataQuery = model.find(filter);

  if (select) dataQuery = dataQuery.select(select);

  for (const item of populate) {
    dataQuery = dataQuery.populate(item);
  }

  const [data, total] = await Promise.all([
    dataQuery
      .sort(query.sortBy
        ? { [query.sortBy]: query.sortOrder === "asc" ? 1 : -1 }
        : { createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    model.countDocuments(filter),
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const createActivityLog = async (
  admin: IAuthUser,
  action: string,
  targetType: string,
  targetId?: string,
  description?: string,
  metadata?: Query,
) => {
  try {
    await AdminActivityLog.create({
      admin: objectId(admin.userId),
      action,
      targetType,
      targetId: targetId && Types.ObjectId.isValid(targetId)
        ? objectId(targetId)
        : undefined,
      description: description || action,
      metadata,
    });
  } catch (error) {
    // Activity logging must not break the primary admin operation.
    console.error("Admin activity log error:", error);
  }
};

const dateFilter = (query: Query, field = "createdAt") => {
  const filter: Query = {};

  if (query.startDate || query.endDate) {
    filter[field] = {};

    if (query.startDate) {
      filter[field].$gte = new Date(query.startDate);
    }

    if (query.endDate) {
      const end = new Date(query.endDate);
      end.setHours(23, 59, 59, 999);
      filter[field].$lte = end;
    }
  }

  return filter;
};

const searchFilter = (
  search: string,
  fields: string[],
): Query => {
  if (!search) return {};

  const regex = new RegExp(escapeRegex(search), "i");

  return {
    $or: fields.map((field) => ({
      [field]: regex,
    })),
  };
};

const findById = async (
  model: any,
  id: string,
  label: string,
  populate: any[] = [],
) => {
  validateId(id, label);

  let query = model.findById(id);

  for (const item of populate) {
    query = query.populate(item);
  }

  const result = await query;

  if (!result) {
    throw new AppError(404, `${label} not found`);
  }

  return result;
};

// ============================================
// 1. USER MANAGEMENT
// ============================================

const getAllUsers = async (query: Query) => {
  const filter: Query = {
    ...dateFilter(query),
  };

  if (query.role) filter.role = query.role;
  if (query.status === "BLOCKED") filter.isBlocked = true;
  if (query.status === "ACTIVE") filter.isBlocked = { $ne: true };
  if (query.status === "VERIFIED") filter.isVerified = true;
  if (query.status === "UNVERIFIED") filter.isVerified = { $ne: true };
  if (query.profession) filter.profession = query.profession;
  if (query.gender) filter.gender = query.gender;

  Object.assign(
    filter,
    searchFilter(query.search, ["name", "email", "phone"]),
  );

  return paginatedResult(
    User,
    filter,
    query,
    [],
    "-password -refreshToken",
  );
};

const getUserById = async (userId: string) => {
  return findById(User, userId, "User");
};

const updateUserStatus = async (
  admin: IAuthUser,
  userId: string,
  status: string,
) => {
  validateId(userId, "User ID");

  if (admin.userId === userId) {
    throw new AppError(400, "You cannot change your own account status");
  }

  const update: Query = {};

  if (status === "BLOCKED") update.isBlocked = true;
  else if (status === "ACTIVE") update.isBlocked = false;
  else if (status === "VERIFIED") update.isVerified = true;
  else if (status === "UNVERIFIED") update.isVerified = false;
  else {
    throw new AppError(400, "Invalid user status");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: update },
    { new: true, runValidators: true },
  ).select("-password -refreshToken");

  if (!user) throw new AppError(404, "User not found");

  await createActivityLog(
    admin,
    `USER_${status}`,
    "USER",
    userId,
    `Admin changed user status to ${status}`,
  );

  return user;
};

const updateUserRole = async (
  admin: IAuthUser,
  userId: string,
  role: string,
) => {
  validateId(userId, "User ID");

  if (admin.userId === userId) {
    throw new AppError(400, "You cannot change your own role");
  }

  if (!["USER", "ADMIN", "SUPER_ADMIN"].includes(role)) {
    throw new AppError(400, "Invalid user role");
  }

  if (admin.role !== "SUPER_ADMIN" && role === "SUPER_ADMIN") {
    throw new AppError(403, "Only SUPER_ADMIN can assign SUPER_ADMIN role");
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { role } },
    { new: true, runValidators: true },
  ).select("-password -refreshToken");

  if (!user) throw new AppError(404, "User not found");

  await createActivityLog(
    admin,
    "USER_ROLE_UPDATED",
    "USER",
    userId,
    `User role changed to ${role}`,
  );

  return user;
};

const deleteUser = async (admin: IAuthUser, userId: string) => {
  validateId(userId, "User ID");

  if (admin.userId === userId) {
    throw new AppError(400, "You cannot delete your own account");
  }

  const user = await User.findById(userId);
  if (!user) throw new AppError(404, "User not found");

  await User.findByIdAndUpdate(userId, {
    $set: {
      isDeleted: true,
      isBlocked: true,
      deletedAt: new Date(),
    },
  });

  await createActivityLog(
    admin,
    "USER_DELETED",
    "USER",
    userId,
    "User account soft deleted",
  );

  return { message: "User deleted successfully" };
};

const getUserStats = async () => {
  const [
    totalUsers,
    totalAdmins,
    blockedUsers,
    verifiedUsers,
    unverifiedUsers,
    recentUsers,
  ] = await Promise.all([
    User.countDocuments({ isDeleted: { $ne: true } }),
    User.countDocuments({ role: { $in: ["ADMIN", "SUPER_ADMIN"] } }),
    User.countDocuments({ isBlocked: true }),
    User.countDocuments({ isVerified: true }),
    User.countDocuments({ isVerified: { $ne: true } }),
    User.find({ isDeleted: { $ne: true } })
      .select("-password -refreshToken")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  return {
    totalUsers,
    totalAdmins,
    blockedUsers,
    verifiedUsers,
    unverifiedUsers,
    recentUsers,
  };
};

// ============================================
// 2. LISTING MANAGEMENT
// ============================================

const getAllListings = async (query: Query) => {
  const filter: Query = {
    ...dateFilter(query),
  };

  if (query.status) filter.status = query.status;
  if (query.listingType) filter.listingType = query.listingType;
  if (query.district) filter["location.district"] = new RegExp(escapeRegex(query.district), "i");
  if (query.area) filter["location.area"] = new RegExp(escapeRegex(query.area), "i");
  if (query.isVerified !== undefined) {
    filter.isVerified = query.isVerified === "true";
  }
  if (query.ownerId) {
    validateId(query.ownerId, "Owner ID");
    filter.owner = objectId(query.ownerId);
  }

  if (query.minRent || query.maxRent) {
    filter["rent.amount"] = {};
    if (query.minRent) filter["rent.amount"].$gte = Number(query.minRent);
    if (query.maxRent) filter["rent.amount"].$lte = Number(query.maxRent);
  }

  Object.assign(
    filter,
    searchFilter(query.search, ["title", "description"]),
  );

  const result = await paginatedResult(
    Listing,
    filter,
    query,
    [{
      path: "owner",
      select: "name email phone profileImage role",
    }],
  );

  return result;
};

const getListingById = async (listingId: string) => {
  return findById(Listing, listingId, "Listing", [{
    path: "owner",
    select: "name email phone profileImage role",
  }]);
};

const updateListingAction = async (
  admin: IAuthUser,
  listingId: string,
  action: string,
) => {
  const listing = await findById(Listing, listingId, "Listing");

  const update: Query = {};

  switch (action) {
    case "APPROVE":
      if (listing.status !== "PENDING_APPROVAL") {
        throw new AppError(400, "Only pending listings can be approved");
      }
      update.status = "AVAILABLE";
      update.isVerified = true;
      break;

    case "REJECT":
      update.status = "CLOSED";
      update.isVerified = false;
      break;

    case "VERIFY":
      update.isVerified = true;
      break;

    case "UNVERIFY":
      update.isVerified = false;
      break;

    case "CLOSE":
      update.status = "CLOSED";
      break;

    case "REOPEN":
      if (Number(listing.availableSeats) <= 0) {
        throw new AppError(400, "Listing has no available seats");
      }
      update.status = "AVAILABLE";
      break;

    default:
      throw new AppError(400, "Invalid listing action");
  }

  const updated = await Listing.findByIdAndUpdate(
    listingId,
    { $set: update },
    { new: true, runValidators: true },
  );

  await createActivityLog(
    admin,
    `LISTING_${action}`,
    "LISTING",
    listingId,
    `Admin performed ${action} on listing`,
  );

  return updated;
};

const deleteListing = async (
  admin: IAuthUser,
  listingId: string,
) => {
  await findById(Listing, listingId, "Listing");

  const activeBooking = await Booking.exists({
    listing: listingId,
    status: { $in: ["PENDING", "CONFIRMED"] },
  });

  if (activeBooking) {
    throw new AppError(400, "Cannot delete listing with active bookings");
  }

  await Listing.findByIdAndUpdate(listingId, {
    $set: { status: "CLOSED", isDeleted: true },
  });

  await createActivityLog(
    admin,
    "LISTING_DELETED",
    "LISTING",
    listingId,
    "Admin deleted listing",
  );

  return { message: "Listing deleted successfully" };
};

const getListingStats = async () => {
  const [total, available, pending, booked, closed, verified] =
    await Promise.all([
      Listing.countDocuments({ isDeleted: { $ne: true } }),
      Listing.countDocuments({ status: "AVAILABLE" }),
      Listing.countDocuments({ status: "PENDING_APPROVAL" }),
      Listing.countDocuments({ status: "BOOKED" }),
      Listing.countDocuments({ status: "CLOSED" }),
      Listing.countDocuments({ isVerified: true }),
    ]);

  return { total, available, pending, booked, closed, verified };
};

// ============================================
// 3. BOOKING MANAGEMENT
// ============================================

const getAllBookings = async (query: Query) => {
  const filter: Query = {
    ...dateFilter(query),
  };

  if (query.status) filter.status = query.status;
  if (query.seekerId) filter.seeker = objectId(query.seekerId);
  if (query.ownerId) filter.owner = objectId(query.ownerId);
  if (query.listingId) filter.listing = objectId(query.listingId);

  return paginatedResult(
    Booking,
    filter,
    query,
    [
      { path: "seeker", select: "name email phone" },
      { path: "owner", select: "name email phone" },
      { path: "listing", select: "title listingType rent location status" },
    ],
  );
};

const getBookingById = async (bookingId: string) => {
  return findById(Booking, bookingId, "Booking", [
    { path: "seeker", select: "name email phone" },
    { path: "owner", select: "name email phone" },
    { path: "listing" },
  ]);
};

const updateBookingAction = async (
  admin: IAuthUser,
  bookingId: string,
  action: string,
) => {
  const booking = await findById(Booking, bookingId, "Booking");

  if (action === "CANCEL") {
    if (!["PENDING", "CONFIRMED"].includes(booking.status)) {
      throw new AppError(400, "This booking cannot be cancelled");
    }

    if (booking.status === "CONFIRMED") {
      const session = await mongoose.startSession();

      try {
        await session.withTransaction(async () => {
          await Booking.findByIdAndUpdate(
            bookingId,
            { $set: { status: "CANCELLED", cancelledAt: new Date() } },
            { session },
          );

          await Listing.findByIdAndUpdate(
            booking.listing,
            {
              $inc: { availableSeats: Number(booking.requestedSeats || 1) },
              $set: { status: "AVAILABLE" },
            },
            { session },
          );
        });
      } finally {
        await session.endSession();
      }
    } else {
      await Booking.findByIdAndUpdate(bookingId, {
        $set: { status: "CANCELLED", cancelledAt: new Date() },
      });
    }
  } else if (action === "COMPLETE") {
    if (booking.status !== "CONFIRMED") {
      throw new AppError(400, "Only confirmed bookings can be completed");
    }

    await Booking.findByIdAndUpdate(bookingId, {
      $set: { status: "COMPLETED", completedAt: new Date() },
    });
  } else {
    throw new AppError(400, "Invalid booking action");
  }

  await createActivityLog(
    admin,
    `BOOKING_${action}`,
    "BOOKING",
    bookingId,
    `Admin performed ${action} on booking`,
  );

  return getBookingById(bookingId);
};

const getBookingStats = async () => {
  const statuses = ["PENDING", "CONFIRMED", "REJECTED", "CANCELLED", "COMPLETED"] as const;

  const result = await Promise.all(
    statuses.map(async (status) => ({
      status,
      count: await Booking.countDocuments({ status }),
    })),
  );

  return {
    total: result.reduce((sum, item) => sum + item.count, 0),
    statuses: result,
  };
};

// ============================================
// 4. REPORT MANAGEMENT
// ============================================

const getAllReports = async (query: Query) => {
  const filter: Query = {
    ...dateFilter(query),
  };

  if (query.status) filter.status = query.status;
  if (query.type) filter.type = query.type;
  if (query.targetType) filter.targetType = query.targetType;
  if (query.reporterId) filter.reporter = objectId(query.reporterId);

  return paginatedResult(
    Report,
    filter,
    query,
    [
      { path: "reporter", select: "name email" },
      { path: "reviewedBy", select: "name email" },
    ],
  );
};

const getReportById = async (reportId: string) => {
  return findById(Report, reportId, "Report", [
    { path: "reporter", select: "name email phone" },
    { path: "reviewedBy", select: "name email" },
  ]);
};

const updateReport = async (
  admin: IAuthUser,
  reportId: string,
  status: string,
  adminNote?: string,
) => {
  const allowed = ["PENDING", "UNDER_REVIEW", "RESOLVED", "REJECTED"];

  if (!allowed.includes(status)) {
    throw new AppError(400, "Invalid report status");
  }

  const report = await Report.findByIdAndUpdate(
    reportId,
    {
      $set: {
        status,
        adminNote,
        reviewedBy: objectId(admin.userId),
        reviewedAt: new Date(),
      },
    },
    { new: true, runValidators: true },
  );

  if (!report) throw new AppError(404, "Report not found");

  await createActivityLog(
    admin,
    "REPORT_UPDATED",
    "REPORT",
    reportId,
    `Report status changed to ${status}`,
  );

  return report;
};

const getReportStats = async () => {
  const statuses = ["PENDING", "UNDER_REVIEW", "RESOLVED", "REJECTED"] as const;

  const result = await Promise.all(
    statuses.map(async (status) => ({
      status,
      count: await Report.countDocuments({ status }),
    })),
  );

  return {
    total: result.reduce((sum, item) => sum + item.count, 0),
    statuses: result,
  };
};

// ============================================
// 5. ADMIN ACTIVITY LOGS
// ============================================

const getActivityLogs = async (query: Query) => {
  const filter: Query = {
    ...dateFilter(query),
  };

  if (query.adminId) filter.admin = objectId(query.adminId);
  if (query.action) filter.action = query.action;
  if (query.targetType) filter.targetType = query.targetType;

  return paginatedResult(
    AdminActivityLog,
    filter,
    query,
    [{ path: "admin", select: "name email role" }],
  );
};

const getActivityLogById = async (logId: string) => {
  return findById(AdminActivityLog, logId, "Activity log", [
    { path: "admin", select: "name email role" },
  ]);
};

// ============================================
// 6. REVIEW MANAGEMENT
// ============================================

const getAllReviews = async (query: Query) => {
  const filter: Query = {
    ...dateFilter(query),
  };

  if (query.rating) filter.rating = Number(query.rating);
  if (query.isVerifiedVisit !== undefined) {
    filter.isVerifiedVisit = query.isVerifiedVisit === "true";
  }

  if (query.status === "HIDDEN" || query.isHidden === "true") {
    filter.isHidden = true;
  } else if (query.status === "VISIBLE" || query.isHidden === "false") {
    filter.isHidden = { $ne: true };
  }

  if (query.reviewerId) filter.reviewer = objectId(query.reviewerId);
  if (query.ownerId) filter.owner = objectId(query.ownerId);
  if (query.listingId) filter.listing = objectId(query.listingId);

  return paginatedResult(
    Review,
    filter,
    query,
    [
      { path: "reviewer", select: "name email" },
      { path: "owner", select: "name email" },
      { path: "listing", select: "title listingType" },
      { path: "hiddenBy", select: "name email" },
    ],
  );
};

const getReviewById = async (reviewId: string) => {
  return findById(Review, reviewId, "Review", [
    { path: "reviewer", select: "name email" },
    { path: "owner", select: "name email" },
    { path: "listing", select: "title listingType" },
    { path: "hiddenBy", select: "name email" },
  ]);
};

const updateReviewAction = async (
  admin: IAuthUser,
  reviewId: string,
  action: string,
) => {
  const review = await findById(Review, reviewId, "Review");

  if (action === "HIDE") {
    await Review.findByIdAndUpdate(reviewId, {
      $set: {
        isHidden: true,
        hiddenAt: new Date(),
        hiddenBy: objectId(admin.userId),
      },
    });
  } else if (action === "RESTORE") {
    await Review.findByIdAndUpdate(reviewId, {
      $set: { isHidden: false },
      $unset: { hiddenAt: 1, hiddenBy: 1 },
    });
  } else if (action === "DELETE") {
    await Review.findByIdAndDelete(reviewId);
  } else {
    throw new AppError(400, "Invalid review action");
  }

  await createActivityLog(
    admin,
    `REVIEW_${action === "DELETE" ? "DELETED" : action === "HIDE" ? "HIDDEN" : "RESTORED"}`,
    "REVIEW",
    reviewId,
    `Admin performed ${action} on review`,
  );

  return action === "DELETE" ? { message: "Review deleted" } : getReviewById(reviewId);
};

const getReviewStats = async () => {
  const [
    totalReviews,
    hiddenReviews,
    verifiedVisitReviews,
    averageResult,
    distribution,
  ] = await Promise.all([
    Review.countDocuments(),
    Review.countDocuments({ isHidden: true }),
    Review.countDocuments({ isVerifiedVisit: true }),
    Review.aggregate([
      { $match: { isHidden: { $ne: true } } },
      { $group: { _id: null, average: { $avg: "$rating" } } },
    ]),
    Review.aggregate([
      { $match: { isHidden: { $ne: true } } },
      { $group: { _id: "$rating", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  return {
    totalReviews,
    visibleReviews: totalReviews - hiddenReviews,
    hiddenReviews,
    verifiedVisitReviews,
    averageRating: Number(averageResult[0]?.average || 0),
    ratingDistribution: distribution.map((item: Query) => ({
      rating: item._id,
      count: item.count,
    })),
  };
};

// ============================================
// 7. NOTIFICATION MANAGEMENT
// ============================================

const getAllNotifications = async (query: Query) => {
  const filter: Query = {
    ...dateFilter(query),
  };

  if (query.type) filter.type = query.type;
  if (query.recipientId) filter.recipient = objectId(query.recipientId);

  if (query.isRead !== undefined) {
    filter.isRead = query.isRead === "true";
  }

  return paginatedResult(
    Notification,
    filter,
    query,
    [
      { path: "recipient", select: "name email" },
      { path: "sender", select: "name email" },
    ],
  );
};

const getNotificationById = async (notificationId: string) => {
  return findById(Notification, notificationId, "Notification", [
    { path: "recipient", select: "name email" },
    { path: "sender", select: "name email" },
  ]);
};

const deleteNotification = async (
  admin: IAuthUser,
  notificationId: string,
) => {
  const notification = await Notification.findByIdAndDelete(notificationId);

  if (!notification) {
    throw new AppError(404, "Notification not found");
  }

  await createActivityLog(
    admin,
    "NOTIFICATION_DELETED",
    "NOTIFICATION",
    notificationId,
    "Admin deleted notification",
  );

  return { message: "Notification deleted successfully" };
};

const getNotificationStats = async () => {
  const [
    totalNotifications,
    readNotifications,
    unreadNotifications,
    broadcastNotifications,
    recipientStats,
  ] = await Promise.all([
    Notification.countDocuments(),
    Notification.countDocuments({ isRead: true }),
    Notification.countDocuments({ isRead: false }),
    Notification.countDocuments({ type: "ADMIN_ANNOUNCEMENT" }),
    Notification.distinct("recipient"),
  ]);

  return {
    totalNotifications,
    readNotifications,
    unreadNotifications,
    broadcastNotifications,
    totalRecipients: recipientStats.length,
  };
};

// ============================================
// 8. ADMIN NOTIFICATION BROADCAST
// ============================================

const sendAdminBroadcast = async (
  admin: IAuthUser,
  payload: Query,
) => {
  const { target, userIds, title, message } = payload;

  let recipients: any[] = [];

  if (target === "ALL_USERS") {
    recipients = await User.find({
      role: "USER",
      isBlocked: { $ne: true },
      isDeleted: { $ne: true },
    }).select("_id");
  } else if (target === "ADMINS") {
    recipients = await User.find({
      role: { $in: ["ADMIN", "SUPER_ADMIN"] },
      isBlocked: { $ne: true },
      isDeleted: { $ne: true },
    }).select("_id");
  } else if (target === "USERS") {
    if (!Array.isArray(userIds) || userIds.length === 0) {
      throw new AppError(400, "Please provide user IDs");
    }

    if (userIds.length > 5000) {
      throw new AppError(400, "Maximum 5000 recipients allowed");
    }

    const ids = [...new Set(userIds.map(String))];

    for (const id of ids) validateId(id, "User ID");

    recipients = await User.find({
      _id: { $in: ids.map(objectId) },
      isBlocked: { $ne: true },
      isDeleted: { $ne: true },
    }).select("_id");
  } else {
    throw new AppError(400, "Invalid notification target");
  }

  if (!recipients.length) {
    throw new AppError(404, "No eligible recipients found");
  }

  const documents = recipients.map((recipient) => ({
    recipient: recipient._id,
    sender: objectId(admin.userId),
    type: "ADMIN_ANNOUNCEMENT",
    title,
    message,
    isRead: false,
  }));

  const inserted = await Notification.insertMany(documents, {
    ordered: false,
  });

  await createActivityLog(
    admin,
    "NOTIFICATION_SENT",
    "NOTIFICATION",
    undefined,
    "Admin broadcast notification sent",
    {
      target,
      totalRecipients: recipients.length,
      successfulNotifications: inserted.length,
    },
  );

  return {
    target,
    totalRecipients: recipients.length,
    successfulNotifications: inserted.length,
    failedNotifications: recipients.length - inserted.length,
  };
};

// ============================================
// 9. ANALYTICS & REPORTS
// ============================================

const getAnalyticsSummary = async (query: Query = {}) => {
  const startDate = query.startDate
    ? new Date(query.startDate)
    : new Date(new Date().getFullYear(), 0, 1);

  const endDate = query.endDate
    ? new Date(query.endDate)
    : new Date();

  const range = {
    createdAt: { $gte: startDate, $lte: endDate },
  };

  const [
    totalUsers,
    newUsers,
    totalListings,
    newListings,
    totalBookings,
    totalReports,
    totalReviews,
    totalWishlists,
    totalVisitRequests,
  ] = await Promise.all([
    User.countDocuments({ isDeleted: { $ne: true } }),
    User.countDocuments(range),
    Listing.countDocuments({ isDeleted: { $ne: true } }),
    Listing.countDocuments(range),
    Booking.countDocuments(range),
    Report.countDocuments(range),
    Review.countDocuments(range),
    Wishlist.countDocuments(range),
    VisitRequest.countDocuments(range),
  ]);

  return {
    period: { startDate, endDate },
    users: { total: totalUsers, new: newUsers },
    listings: { total: totalListings, new: newListings },
    bookings: { total: totalBookings },
    reports: { total: totalReports },
    reviews: { total: totalReviews },
    wishlists: { total: totalWishlists },
    visitRequests: { total: totalVisitRequests },
  };
};

const getMonthlyAnalytics = async (query: Query = {}) => {
  const year = Number(query.year) || new Date().getFullYear();

  const start = new Date(year, 0, 1);
  const end = new Date(year + 1, 0, 1);

  const aggregateMonthly = async (model: any) =>
    model.aggregate([
      { $match: { createdAt: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

  const [
    users,
    listings,
    bookings,
    reports,
    reviews,
  ] = await Promise.all([
    aggregateMonthly(User),
    aggregateMonthly(Listing),
    aggregateMonthly(Booking),
    aggregateMonthly(Report),
    aggregateMonthly(Review),
  ]);

  const toMonthlyArray = (items: Query[]) =>
    Array.from({ length: 12 }, (_, index) => {
      const month = index + 1;
      const found = items.find((item) => item._id === month);

      return { month, count: found?.count || 0 };
    });

  return {
    year,
    users: toMonthlyArray(users),
    listings: toMonthlyArray(listings),
    bookings: toMonthlyArray(bookings),
    reports: toMonthlyArray(reports),
    reviews: toMonthlyArray(reviews),
  };
};

// ============================================
// 10. PLATFORM SETTINGS
// ============================================

const getPlatformSettings = async () => {
  const settings = await PlatformSettings.findOne().lean();

  return settings || {};
};

const updatePlatformSettings = async (
  admin: IAuthUser,
  payload: Query,
) => {
  const allowedKeys = [
    "platformName",
    "platformEmail",
    "supportEmail",
    "supportPhone",
    "maintenanceMode",
    "maintenanceMessage",
    "allowRegistration",
    "allowListingCreation",
    "maxImagesPerListing",
    "commissionRate",
    "termsAndConditions",
    "privacyPolicy",
  ];

  const update: Query = {};

  for (const key of allowedKeys) {
    if (payload[key] !== undefined) {
      update[key] = payload[key];
    }
  }

  if (!Object.keys(update).length) {
    throw new AppError(400, "No valid settings provided");
  }

  const settings = await PlatformSettings.findOneAndUpdate(
    {},
    {
      $set: {
        ...update,
        updatedBy: objectId(admin.userId),
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );

  await createActivityLog(
    admin,
    "SETTINGS_UPDATED",
    "SETTINGS",
    undefined,
    "Platform settings updated",
    { changedKeys: Object.keys(update) },
  );

  return settings;
};

// ============================================
// 11. SYSTEM MANAGEMENT
// ============================================

const getSystemInfo = async () => {
  const settings = await PlatformSettings.findOne().lean();

  return {
    environment: process.env.NODE_ENV || "development",
    nodeVersion: process.version,
    platform: process.platform,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    database: {
      status: mongoose.connection.readyState === 1
        ? "CONNECTED"
        : "DISCONNECTED",
      name: mongoose.connection.name,
      host: mongoose.connection.host,
    },
    maintenanceMode: settings?.maintenanceMode || false,
  };
};

const updateMaintenanceMode = async (
  admin: IAuthUser,
  enabled: boolean,
  message?: string,
) => {
  const settings = await PlatformSettings.findOneAndUpdate(
    {},
    {
      $set: {
        maintenanceMode: enabled,
        ...(message !== undefined ? { maintenanceMessage: message } : {}),
        updatedBy: objectId(admin.userId),
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    },
  );

  await createActivityLog(
    admin,
    enabled ? "MAINTENANCE_ENABLED" : "MAINTENANCE_DISABLED",
    "SYSTEM",
    undefined,
    `Maintenance mode ${enabled ? "enabled" : "disabled"}`,
  );

  return settings;
};

// ============================================
// 12. WISHLIST MANAGEMENT
// ============================================

const getAllWishlists = async (query: Query) => {
  const filter: Query = {
    ...dateFilter(query),
  };

  if (query.userId) {
    validateId(query.userId, "User ID");
    filter.user = objectId(query.userId);
  }

  if (query.listingId) {
    validateId(query.listingId, "Listing ID");
    filter.listing = objectId(query.listingId);
  }

  return paginatedResult(
    Wishlist,
    filter,
    query,
    [
      { path: "user", select: "name email phone profileImage" },
      { path: "listing", select: "title listingType rent status images owner" },
    ],
  );
};

const getWishlistById = async (wishlistId: string) => {
  return findById(Wishlist, wishlistId, "Wishlist", [
    { path: "user", select: "name email phone profileImage" },
    { path: "listing", select: "title listingType rent status images owner" },
  ]);
};

const deleteWishlist = async (
  admin: IAuthUser,
  wishlistId: string,
) => {
  const wishlist = await Wishlist.findByIdAndDelete(wishlistId);

  if (!wishlist) throw new AppError(404, "Wishlist not found");

  await createActivityLog(
    admin,
    "WISHLIST_DELETED",
    "WISHLIST",
    wishlistId,
    "Admin deleted wishlist entry",
  );

  return { message: "Wishlist entry deleted successfully" };
};

const getWishlistStats = async () => {
  const [
    totalWishlists,
    totalUsers,
    totalListings,
    topListings,
  ] = await Promise.all([
    Wishlist.countDocuments(),
    Wishlist.distinct("user"),
    Wishlist.distinct("listing"),
    Wishlist.aggregate([
      {
        $group: {
          _id: "$listing",
          wishlistCount: { $sum: 1 },
        },
      },
      { $sort: { wishlistCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "listings",
          localField: "_id",
          foreignField: "_id",
          as: "listing",
        },
      },
      { $unwind: { path: "$listing", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          wishlistCount: 1,
          title: "$listing.title",
          listingType: "$listing.listingType",
          rent: "$listing.rent",
        },
      },
    ]),
  ]);

  return {
    totalWishlists,
    totalUsers: totalUsers.length,
    totalListings: totalListings.length,
    topListings,
  };
};

// ============================================
// 13. VISIT REQUEST MANAGEMENT
// ============================================

const getAllVisitRequests = async (query: Query) => {
  const filter: Query = {
    ...dateFilter(query),
  };

  if (query.status) filter.status = query.status;

  if (query.seekerId) {
    validateId(query.seekerId, "Seeker ID");
    filter.seeker = objectId(query.seekerId);
  }

  if (query.listingId) {
    validateId(query.listingId, "Listing ID");
    filter.listing = objectId(query.listingId);
  }

  return paginatedResult(
    VisitRequest,
    filter,
    query,
    [
      { path: "seeker", select: "name email phone" },
      {
        path: "listing",
        select: "title listingType rent location owner status",
        populate: {
          path: "owner",
          select: "name email phone",
        },
      },
    ],
  );
};

const getVisitRequestById = async (visitRequestId: string) => {
  return findById(VisitRequest, visitRequestId, "Visit request", [
    { path: "seeker", select: "name email phone" },
    {
      path: "listing",
      populate: {
        path: "owner",
        select: "name email phone",
      },
    },
  ]);
};

const getVisitRequestStats = async () => {
  const statuses = [
    "REQUESTED",
    "ACCEPTED",
    "REJECTED",
    "CANCELLED",
    "COMPLETED",
  ] as const;

  const counts = await Promise.all(
    statuses.map(async (status) => ({
      status,
      count: await VisitRequest.countDocuments({ status }),
    })),
  );

  return {
    total: counts.reduce((sum, item) => sum + item.count, 0),
    statuses: counts,
  };
};

// ============================================
// EXPORT ADMIN SERVICE
// ============================================

export const AdminService = {
  // User
  getAllUsers,
  getUserById,
  updateUserStatus,
  updateUserRole,
  deleteUser,
  getUserStats,

  // Listing
  getAllListings,
  getListingById,
  updateListingAction,
  deleteListing,
  getListingStats,

  // Booking
  getAllBookings,
  getBookingById,
  updateBookingAction,
  getBookingStats,

  // Report
  getAllReports,
  getReportById,
  updateReport,
  getReportStats,

  // Activity
  getActivityLogs,
  getActivityLogById,

  // Review
  getAllReviews,
  getReviewById,
  updateReviewAction,
  getReviewStats,

  // Notification
  getAllNotifications,
  getNotificationById,
  deleteNotification,
  getNotificationStats,
  sendAdminBroadcast,

  // Analytics
  getAnalyticsSummary,
  getMonthlyAnalytics,

  // Settings
  getPlatformSettings,
  updatePlatformSettings,

  // System
  getSystemInfo,
  updateMaintenanceMode,

  // Wishlist
  getAllWishlists,
  getWishlistById,
  deleteWishlist,
  getWishlistStats,

  // Visit Request
  getAllVisitRequests,
  getVisitRequestById,
  getVisitRequestStats,
};
