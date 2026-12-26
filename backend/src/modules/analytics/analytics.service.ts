
import { Listing } from "../listing/listing.model.js";
import { Booking } from "../booking/booking.model.js";
import { Report } from "../report/report.model.js";

import type {
  IAnalyticsQuery,
  IOverviewStats,
} from "./analytics.interface.js";
import { User } from "../users/user.model.js";

// ============================================
// Date Filter Helper
// ============================================

const getDateFilter = (query: IAnalyticsQuery) => {
  if (query.year) {
    return {
      start: new Date(`${query.year}-01-01T00:00:00.000Z`),
      end: new Date(`${query.year + 1}-01-01T00:00:00.000Z`),
    };
  }

  return {
    start: query.startDate
      ? new Date(`${query.startDate}T00:00:00.000Z`)
      : undefined,

    end: query.endDate
      ? new Date(
          new Date(`${query.endDate}T00:00:00.000Z`).getTime() +
            24 * 60 * 60 * 1000,
        )
      : undefined,
  };
};

const getCreatedAtFilter = (query: IAnalyticsQuery) => {
  const { start, end } = getDateFilter(query);

  if (!start && !end) return {};

  return {
    createdAt: {
      ...(start && { $gte: start }),
      ...(end && { $lt: end }),
    },
  };
};

// ============================================
// Overview Statistics
// ============================================

const getOverviewStats = async (
  query: IAnalyticsQuery,
): Promise<IOverviewStats> => {
  const dateFilter = getCreatedAtFilter(query);

  const [
    totalUsers,
    totalListings,
    totalBookings,
    totalReports,
    pendingListings,
    pendingBookings,
    pendingReports,
    availableListings,
    bookedListings,
    rentedListings,
  ] = await Promise.all([
    User.countDocuments(dateFilter),

    Listing.countDocuments(dateFilter),

    Booking.countDocuments(dateFilter),

    Report.countDocuments(dateFilter),

    Listing.countDocuments({
      ...dateFilter,
      status: "PENDING_APPROVAL",
    }),

    Booking.countDocuments({
      ...dateFilter,
      status: "PENDING",
    }),

    Report.countDocuments({
      ...dateFilter,
      status: "PENDING",
    }),

    Listing.countDocuments({
      ...dateFilter,
      status: "AVAILABLE",
    }),

    Listing.countDocuments({
      ...dateFilter,
      status: "BOOKED",
    }),

    Listing.countDocuments({
      ...dateFilter,
      status: "RENTED_OUT",
    }),
  ]);

  return {
    totalUsers,
    totalListings,
    totalBookings,
    totalReports,
    pendingListings,
    pendingBookings,
    pendingReports,
    availableListings,
    bookedListings,
    rentedListings,
  };
};

// ============================================
// Monthly Statistics
// ============================================

const getMonthlyStats = async (query: IAnalyticsQuery) => {
  const year = query.year ?? new Date().getFullYear();

  const startDate = new Date(`${year}-01-01T00:00:00.000Z`);
  const endDate = new Date(`${year + 1}-01-01T00:00:00.000Z`);

  const [listingStats, bookingStats, userStats] = await Promise.all([
    Listing.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $group: {
          _id: { $month: "$createdAt" },
          count: { $sum: 1 },
        },
      },
    ]),

    Booking.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $group: {
          _id: { $month: "$createdAt" },
          count: { $sum: 1 },
        },
      },
    ]),

    User.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $group: {
          _id: { $month: "$createdAt" },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const monthlyStats = Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;

    return {
      month: new Date(Date.UTC(year, index, 1)).toLocaleString("en-US", {
        month: "long",
        timeZone: "UTC",
      }),

      listings:
        listingStats.find((item) => item._id === month)?.count ?? 0,

      bookings:
        bookingStats.find((item) => item._id === month)?.count ?? 0,

      users:
        userStats.find((item) => item._id === month)?.count ?? 0,
    };
  });

  return monthlyStats;
};

// ============================================
// Recent Users
// ============================================

const getRecentUsers = async (limit = 5) => {
  return User.find()
    .select("name email role createdAt")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

// ============================================
// Recent Listings
// ============================================

const getRecentListings = async (limit = 5) => {
  return Listing.find()
    .select("title listingType status rent.amount createdAt owner")
    .populate("owner", "name email")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

// ============================================
// Recent Bookings
// ============================================

const getRecentBookings = async (limit = 5) => {
  return Booking.find()
    .populate("seeker", "name email")
    .populate("owner", "name email")
    .populate("listing", "title listingType")
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

// ============================================
// Dashboard
// ============================================

const getDashboard = async (query: IAnalyticsQuery) => {
  const [
    overview,
    monthlyStats,
    recentUsers,
    recentListings,
    recentBookings,
  ] = await Promise.all([
    getOverviewStats(query),
    getMonthlyStats(query),
    getRecentUsers(),
    getRecentListings(),
    getRecentBookings(),
  ]);

  return {
    overview,
    monthlyStats,
    recentUsers,
    recentListings,
    recentBookings,
  };
};

// ============================================
// Export
// ============================================

export const AnalyticsService = {
  getOverviewStats,
  getMonthlyStats,
  getRecentUsers,
  getRecentListings,
  getRecentBookings,
  getDashboard,
};
