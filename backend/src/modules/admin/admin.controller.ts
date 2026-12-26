
import type { Request, Response, NextFunction } from "express";

import { AdminService } from "./admin.service.js";
import type { IAuthUser } from "../auth/auth.interface.js";

// ============================================
// COMMON CONTROLLER HANDLER
// ============================================

const handleController = (
  callback: (
    req: Request,
    res: Response,
  ) => Promise<unknown>,
  successMessage: string,
  statusCode = 200,
) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await callback(req, res);

      res.status(statusCode).json({
        success: true,
        message: successMessage,
        data,
      });
    } catch (error) {
      next(error);
    }
  };
};

// ============================================
// COMMON HELPERS
// ============================================

const getValidated = (res: Response) => {
  return (res.locals.validated || {}) as {
    body?: Record<string, any>;
    params?: Record<string, any>;
    query?: Record<string, any>;
  };
};

const getAdmin = (req: Request): IAuthUser => {
  return req.user as IAuthUser;
};

// ============================================
// 1. USER MANAGEMENT
// ============================================

const getAllUsers = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getAllUsers(query || {});
  },
  "Users retrieved successfully",
);

const getUserById = handleController(
  async (_req, res) => {
    const { params } = getValidated(res);

    return AdminService.getUserById(params!.userId);
  },
  "User retrieved successfully",
);

const updateUserStatus = handleController(
  async (req, res) => {
    const { params, body } = getValidated(res);

    return AdminService.updateUserStatus(
      getAdmin(req),
      params!.userId,
      body!.status,
    );
  },
  "User status updated successfully",
);

const updateUserRole = handleController(
  async (req, res) => {
    const { params, body } = getValidated(res);

    return AdminService.updateUserRole(
      getAdmin(req),
      params!.userId,
      body!.role,
    );
  },
  "User role updated successfully",
);

const deleteUser = handleController(
  async (req, res) => {
    const { params } = getValidated(res);

    return AdminService.deleteUser(
      getAdmin(req),
      params!.userId,
    );
  },
  "User deleted successfully",
);

const getUserStats = handleController(
  async () => AdminService.getUserStats(),
  "User statistics retrieved successfully",
);

// ============================================
// 2. LISTING MANAGEMENT
// ============================================

const getAllListings = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getAllListings(query || {});
  },
  "Listings retrieved successfully",
);

const getListingById = handleController(
  async (_req, res) => {
    const { params } = getValidated(res);

    return AdminService.getListingById(params!.listingId);
  },
  "Listing retrieved successfully",
);

const updateListingAction = handleController(
  async (req, res) => {
    const { params, body } = getValidated(res);

    return AdminService.updateListingAction(
      getAdmin(req),
      params!.listingId,
      body!.action,
    );
  },
  "Listing action completed successfully",
);

const deleteListing = handleController(
  async (req, res) => {
    const { params } = getValidated(res);

    return AdminService.deleteListing(
      getAdmin(req),
      params!.listingId,
    );
  },
  "Listing deleted successfully",
);

const getListingStats = handleController(
  async () => AdminService.getListingStats(),
  "Listing statistics retrieved successfully",
);

// ============================================
// 3. BOOKING MANAGEMENT
// ============================================

const getAllBookings = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getAllBookings(query || {});
  },
  "Bookings retrieved successfully",
);

const getBookingById = handleController(
  async (_req, res) => {
    const { params } = getValidated(res);

    return AdminService.getBookingById(params!.bookingId);
  },
  "Booking retrieved successfully",
);

const updateBookingAction = handleController(
  async (req, res) => {
    const { params, body } = getValidated(res);

    return AdminService.updateBookingAction(
      getAdmin(req),
      params!.bookingId,
      body!.action,
    );
  },
  "Booking action completed successfully",
);

const getBookingStats = handleController(
  async () => AdminService.getBookingStats(),
  "Booking statistics retrieved successfully",
);

// ============================================
// 4. REPORT MANAGEMENT
// ============================================

const getAllReports = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getAllReports(query || {});
  },
  "Reports retrieved successfully",
);

const getReportById = handleController(
  async (_req, res) => {
    const { params } = getValidated(res);

    return AdminService.getReportById(params!.reportId);
  },
  "Report retrieved successfully",
);

const updateReport = handleController(
  async (req, res) => {
    const { params, body } = getValidated(res);

    return AdminService.updateReport(
      getAdmin(req),
      params!.reportId,
      body!.status,
      body!.adminNote,
    );
  },
  "Report updated successfully",
);

const getReportStats = handleController(
  async () => AdminService.getReportStats(),
  "Report statistics retrieved successfully",
);

// ============================================
// 5. ADMIN ACTIVITY LOGS
// ============================================

const getActivityLogs = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getActivityLogs(query || {});
  },
  "Activity logs retrieved successfully",
);

const getActivityLogById = handleController(
  async (_req, res) => {
    const { params } = getValidated(res);

    return AdminService.getActivityLogById(params!.logId);
  },
  "Activity log retrieved successfully",
);

// ============================================
// 6. REVIEW MANAGEMENT
// ============================================

const getAllReviews = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getAllReviews(query || {});
  },
  "Reviews retrieved successfully",
);

const getReviewById = handleController(
  async (_req, res) => {
    const { params } = getValidated(res);

    return AdminService.getReviewById(params!.reviewId);
  },
  "Review retrieved successfully",
);

const updateReviewAction = handleController(
  async (req, res) => {
    const { params, body } = getValidated(res);

    return AdminService.updateReviewAction(
      getAdmin(req),
      params!.reviewId,
      body!.action,
    );
  },
  "Review action completed successfully",
);

const getReviewStats = handleController(
  async () => AdminService.getReviewStats(),
  "Review statistics retrieved successfully",
);

// ============================================
// 7. NOTIFICATION MANAGEMENT
// ============================================

const getAllNotifications = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getAllNotifications(query || {});
  },
  "Notifications retrieved successfully",
);

const getNotificationById = handleController(
  async (_req, res) => {
    const { params } = getValidated(res);

    return AdminService.getNotificationById(
      params!.notificationId,
    );
  },
  "Notification retrieved successfully",
);

const deleteNotification = handleController(
  async (req, res) => {
    const { params } = getValidated(res);

    return AdminService.deleteNotification(
      getAdmin(req),
      params!.notificationId,
    );
  },
  "Notification deleted successfully",
);

const getNotificationStats = handleController(
  async () => AdminService.getNotificationStats(),
  "Notification statistics retrieved successfully",
);

// ============================================
// 8. ADMIN NOTIFICATION BROADCAST
// ============================================

const sendAdminBroadcast = handleController(
  async (req, res) => {
    const { body } = getValidated(res);

    return AdminService.sendAdminBroadcast(
      getAdmin(req),
      body!,
    );
  },
  "Admin notification broadcast sent successfully",
  201,
);

// ============================================
// 9. ANALYTICS & REPORTS
// ============================================

const getAnalyticsOverview = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getAnalyticsSummary(query || {});
  },
  "Analytics overview retrieved successfully",
);

const getUserGrowthAnalytics = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getMonthlyAnalytics(query || {});
  },
  "User growth analytics retrieved successfully",
);

const getListingStatusAnalytics = handleController(
  async () => AdminService.getListingStats(),
  "Listing status analytics retrieved successfully",
);

const getBookingStatusAnalytics = handleController(
  async () => AdminService.getBookingStats(),
  "Booking status analytics retrieved successfully",
);

const getReportStatusAnalytics = handleController(
  async () => AdminService.getReportStats(),
  "Report status analytics retrieved successfully",
);

const getReviewRatingAnalytics = handleController(
  async () => AdminService.getReviewStats(),
  "Review rating analytics retrieved successfully",
);

const getMonthlyAnalytics = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getMonthlyAnalytics(query || {});
  },
  "Monthly analytics retrieved successfully",
);

const getRecentUsers = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getAllUsers({ ...query, limit: query?.limit || 10 });
  },
  "Recent users retrieved successfully",
);

const getRecentListings = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getAllListings({ ...query, limit: query?.limit || 10 });
  },
  "Recent listings retrieved successfully",
);

const getRecentBookings = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getAllBookings({ ...query, limit: query?.limit || 10 });
  },
  "Recent bookings retrieved successfully",
);

// ============================================
// 10. PLATFORM SETTINGS
// ============================================

const getPlatformSettings = handleController(
  async () => AdminService.getPlatformSettings(),
  "Platform settings retrieved successfully",
);

const updatePlatformSettings = handleController(
  async (req, res) => {
    const { body } = getValidated(res);

    return AdminService.updatePlatformSettings(
      getAdmin(req),
      body!,
    );
  },
  "Platform settings updated successfully",
);

// ============================================
// 11. SYSTEM MANAGEMENT
// ============================================

const getSystemInfo = handleController(
  async () => AdminService.getSystemInfo(),
  "System information retrieved successfully",
);

const updateMaintenanceMode = handleController(
  async (req, res) => {
    const { body } = getValidated(res);

    return AdminService.updateMaintenanceMode(
      getAdmin(req),
      body!.enabled,
      body!.message,
    );
  },
  "Maintenance mode updated successfully",
);

// ============================================
// 12. WISHLIST MANAGEMENT
// ============================================

const getAllWishlists = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getAllWishlists(query || {});
  },
  "Wishlists retrieved successfully",
);

const getWishlistById = handleController(
  async (_req, res) => {
    const { params } = getValidated(res);

    return AdminService.getWishlistById(
      params!.wishlistId,
    );
  },
  "Wishlist retrieved successfully",
);

const deleteWishlist = handleController(
  async (req, res) => {
    const { params } = getValidated(res);

    return AdminService.deleteWishlist(
      getAdmin(req),
      params!.wishlistId,
    );
  },
  "Wishlist deleted successfully",
);

const getWishlistStats = handleController(
  async () => AdminService.getWishlistStats(),
  "Wishlist statistics retrieved successfully",
);

// ============================================
// 13. VISIT REQUEST MANAGEMENT
// ============================================

const getAllVisitRequests = handleController(
  async (_req, res) => {
    const { query } = getValidated(res);

    return AdminService.getAllVisitRequests(query || {});
  },
  "Visit requests retrieved successfully",
);

const getVisitRequestById = handleController(
  async (_req, res) => {
    const { params } = getValidated(res);

    return AdminService.getVisitRequestById(
      params!.visitRequestId,
    );
  },
  "Visit request retrieved successfully",
);

const getVisitRequestStats = handleController(
  async () => AdminService.getVisitRequestStats(),
  "Visit request statistics retrieved successfully",
);

// ============================================
// EXPORT ADMIN CONTROLLER
// ============================================

export const AdminController = {
  // User Management
  getAllUsers,
  getUserById,
  updateUserStatus,
  updateUserRole,
  deleteUser,
  getUserStats,

  // Listing Management
  getAllListings,
  getListingById,
  updateListingAction,
  deleteListing,
  getListingStats,

  // Booking Management
  getAllBookings,
  getBookingById,
  updateBookingAction,
  getBookingStats,

  // Report Management
  getAllReports,
  getReportById,
  updateReport,
  getReportStats,

  // Activity Logs
  getActivityLogs,
  getActivityLogById,

  // Review Management
  getAllReviews,
  getReviewById,
  updateReviewAction,
  getReviewStats,

  // Notification Management
  getAllNotifications,
  getNotificationById,
  deleteNotification,
  getNotificationStats,
  sendAdminBroadcast,

  // Analytics
  getAnalyticsOverview,
  getUserGrowthAnalytics,
  getListingStatusAnalytics,
  getBookingStatusAnalytics,
  getReportStatusAnalytics,
  getReviewRatingAnalytics,
  getMonthlyAnalytics,
  getRecentUsers,
  getRecentListings,
  getRecentBookings,

  // Platform Settings
  getPlatformSettings,
  updatePlatformSettings,

  // System Management
  getSystemInfo,
  updateMaintenanceMode,

  // Wishlist Management
  getAllWishlists,
  getWishlistById,
  deleteWishlist,
  getWishlistStats,

  // Visit Request Management
  getAllVisitRequests,
  getVisitRequestById,
  getVisitRequestStats,
};
