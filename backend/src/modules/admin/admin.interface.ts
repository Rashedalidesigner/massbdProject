
import type { Types } from "mongoose";

import type {
  ADMIN_USER_ROLES,
  ADMIN_USER_STATUSES,
  ADMIN_LISTING_STATUSES,
  ADMIN_LISTING_ACTIONS,
  ADMIN_LISTING_SORT_OPTIONS,
  ADMIN_BOOKING_STATUSES,
  ADMIN_BOOKING_ACTIONS,
  ADMIN_REPORT_TYPES,
  ADMIN_REPORT_STATUSES,
  ADMIN_REPORT_REASONS,
  ADMIN_ACTIVITY_ACTIONS,
  ADMIN_ACTIVITY_TARGET_TYPES,
  ADMIN_REVIEW_STATUSES,
  ADMIN_REVIEW_ACTIONS,
  ADMIN_NOTIFICATION_TYPES,
  ADMIN_NOTIFICATION_TARGETS,
  ADMIN_ANALYTICS_PERIODS,
  ADMIN_ANALYTICS_METRICS,
  PLATFORM_SETTING_KEYS,
  ADMIN_SYSTEM_ACTIONS,
  ADMIN_SYSTEM_STATUSES,
} from "./admin.constant.js";

// ============================================
// COMMON
// ============================================

export interface IAdminPagination {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  search?: string;
  startDate?: string;
  endDate?: string;
}

export interface IAdminPaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type AdminUserRole =
  (typeof ADMIN_USER_ROLES)[number];

export type AdminUserStatus =
  (typeof ADMIN_USER_STATUSES)[number];

export type AdminListingStatus =
  (typeof ADMIN_LISTING_STATUSES)[number];

export type AdminListingAction =
  (typeof ADMIN_LISTING_ACTIONS)[number];

export type AdminListingSortOption =
  (typeof ADMIN_LISTING_SORT_OPTIONS)[number];

export type AdminBookingStatus =
  (typeof ADMIN_BOOKING_STATUSES)[number];

export type AdminBookingAction =
  (typeof ADMIN_BOOKING_ACTIONS)[number];

export type AdminReportType =
  (typeof ADMIN_REPORT_TYPES)[number];

export type AdminReportStatus =
  (typeof ADMIN_REPORT_STATUSES)[number];

export type AdminReportReason =
  (typeof ADMIN_REPORT_REASONS)[number];

export type AdminActivityAction =
  (typeof ADMIN_ACTIVITY_ACTIONS)[number];

export type AdminActivityTargetType =
  (typeof ADMIN_ACTIVITY_TARGET_TYPES)[number];

export type AdminReviewStatus =
  (typeof ADMIN_REVIEW_STATUSES)[number];

export type AdminReviewAction =
  (typeof ADMIN_REVIEW_ACTIONS)[number];

export type AdminNotificationType =
  (typeof ADMIN_NOTIFICATION_TYPES)[number];

export type AdminNotificationTarget =
  (typeof ADMIN_NOTIFICATION_TARGETS)[number];

export type AdminAnalyticsPeriod =
  (typeof ADMIN_ANALYTICS_PERIODS)[number];

export type AdminAnalyticsMetric =
  (typeof ADMIN_ANALYTICS_METRICS)[number];

export type PlatformSettingKey =
  (typeof PLATFORM_SETTING_KEYS)[number];

export type AdminSystemAction =
  (typeof ADMIN_SYSTEM_ACTIONS)[number];

export type AdminSystemStatus =
  (typeof ADMIN_SYSTEM_STATUSES)[number];

// ============================================
// USER MANAGEMENT
// ============================================

export interface IAdminUsersQuery extends IAdminPagination {
  role?: AdminUserRole;
  status?: AdminUserStatus;
  isBlocked?: boolean;
  isVerified?: boolean;
  profession?: string;
  gender?: string;
}

export interface IAdminUpdateUserStatus {
  status: AdminUserStatus;
  reason?: string;
}

export interface IAdminUpdateUserRole {
  role: AdminUserRole;
  reason?: string;
}

export interface IAdminUserStats {
  totalUsers: number;
  activeUsers: number;
  blockedUsers: number;
  deletedUsers: number;
  verifiedUsers: number;
  unverifiedUsers: number;
  admins: number;
  superAdmins: number;
  newUsersToday: number;
  newUsersThisMonth: number;
}

// ============================================
// LISTING MANAGEMENT
// ============================================

export interface IAdminListingsQuery extends IAdminPagination {
  status?: AdminListingStatus;
  listingType?: string;
  district?: string;
  area?: string;
  ownerId?: string;
  isVerified?: boolean;
  minRent?: number;
  maxRent?: number;
  sort?: AdminListingSortOption;
}

export interface IAdminUpdateListingAction {
  action: AdminListingAction;
  reason?: string;
}

export interface IAdminListingStats {
  totalListings: number;
  pendingListings: number;
  availableListings: number;
  bookedListings: number;
  rentedOutListings: number;
  closedListings: number;
  verifiedListings: number;
  unverifiedListings: number;
  newListingsToday: number;
  newListingsThisMonth: number;
}

// ============================================
// BOOKING MANAGEMENT
// ============================================

export interface IAdminBookingsQuery extends IAdminPagination {
  status?: AdminBookingStatus;
  seekerId?: string;
  ownerId?: string;
  listingId?: string;
}

export interface IAdminUpdateBookingAction {
  action: AdminBookingAction;
  reason?: string;
}

export interface IAdminBookingStats {
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  rejectedBookings: number;
  cancelledBookings: number;
  completedBookings: number;
  bookingsToday: number;
  bookingsThisMonth: number;
}

// ============================================
// REPORT MANAGEMENT
// ============================================

export interface IAdminReportsQuery extends IAdminPagination {
  type?: AdminReportType;
  status?: AdminReportStatus;
  reason?: AdminReportReason;
  reporterId?: string;
  targetId?: string;
}

export interface IAdminUpdateReport {
  status: AdminReportStatus;
  adminNote?: string;
}

export interface IAdminReportStats {
  totalReports: number;
  pendingReports: number;
  underReviewReports: number;
  resolvedReports: number;
  rejectedReports: number;
  listingReports: number;
  userReports: number;
}

// ============================================
// ACTIVITY LOGS
// ============================================

export interface IAdminActivityLogsQuery extends IAdminPagination {
  adminId?: string;
  action?: AdminActivityAction;
  targetType?: AdminActivityTargetType;
  targetId?: string;
}

export interface ICreateAdminActivityLog {
  admin: Types.ObjectId | string;
  action: AdminActivityAction;
  targetType: AdminActivityTargetType;
  targetId?: Types.ObjectId | string;
  description: string;
  metadata?: Record<string, unknown>;
}

// ============================================
// REVIEW MANAGEMENT
// ============================================

export interface IAdminReviewsQuery extends IAdminPagination {
  status?: AdminReviewStatus;
  rating?: number;
  isHidden?: boolean;
  isVerifiedVisit?: boolean;
  reviewerId?: string;
  ownerId?: string;
  listingId?: string;
}

export interface IAdminUpdateReviewAction {
  action: AdminReviewAction;
  reason?: string;
}

export interface IAdminReviewStats {
  totalReviews: number;
  visibleReviews: number;
  hiddenReviews: number;
  verifiedVisitReviews: number;
  averageRating: number;
  ratingDistribution: {
    rating: number;
    count: number;
  }[];
}

// ============================================
// NOTIFICATION MANAGEMENT
// ============================================

export interface IAdminNotificationsQuery extends IAdminPagination {
  type?: AdminNotificationType;
  recipientId?: string;
  isRead?: boolean;
}

export interface IAdminSendBroadcast {
  target: AdminNotificationTarget;
  userIds?: string[];
  type: AdminNotificationType;
  title: string;
  message: string;
}

export interface IAdminNotificationStats {
  totalNotifications: number;
  readNotifications: number;
  unreadNotifications: number;
  announcementNotifications: number;
}

export interface IAdminBroadcastResult {
  target: AdminNotificationTarget;
  totalRecipients: number;
  notificationsCreated: number;
  failedRecipients: number;
}

// ============================================
// ANALYTICS
// ============================================

export interface IAdminAnalyticsQuery {
  period?: AdminAnalyticsPeriod;
  year?: number;
  month?: number;
  startDate?: string;
  endDate?: string;
}

export interface IAdminAnalyticsSummary {
  totalUsers: number;
  totalListings: number;
  totalBookings: number;
  totalReports: number;
  totalReviews: number;
  activeListings: number;
  pendingListings: number;
  pendingBookings: number;
}

export interface IAdminMonthlyAnalytics {
  month: string;
  users: number;
  listings: number;
  bookings: number;
  reports: number;
}

// ============================================
// PLATFORM SETTINGS
// ============================================

export interface IPlatformSettings {
  platformName?: string;
  platformEmail?: string;
  supportEmail?: string;
  supportPhone?: string;
  maintenanceMode?: boolean;
  allowRegistration?: boolean;
  allowListingCreation?: boolean;
  requireListingApproval?: boolean;
  maxImagesPerListing?: number;
  maxListingsPerUser?: number;
  commissionPercentage?: number;
}

export interface IAdminUpdatePlatformSettings
  extends IPlatformSettings {}

// ============================================
// SYSTEM MANAGEMENT
// ============================================

export interface IAdminSystemInfo {
  status: AdminSystemStatus;
  maintenanceMode: boolean;
  uptime: number;
  nodeVersion: string;
  environment: string;
  databaseStatus: "CONNECTED" | "DISCONNECTED";
}

export interface IAdminUpdateMaintenanceMode {
  action: AdminSystemAction;
  message?: string;
}

// ============================================
// WISHLIST MANAGEMENT
// ============================================

export interface IAdminWishlistsQuery extends IAdminPagination {
  userId?: string;
  listingId?: string;
}

export interface IAdminWishlistStats {
  totalWishlists: number;
  uniqueUsers: number;
  uniqueListings: number;
}

// ============================================
// VISIT REQUEST MANAGEMENT
// ============================================

export interface IAdminVisitRequestsQuery extends IAdminPagination {
  status?:
    | "REQUESTED"
    | "ACCEPTED"
    | "REJECTED"
    | "CANCELLED"
    | "COMPLETED";
  seekerId?: string;
  listingId?: string;
}

export interface IAdminVisitRequestStats {
  totalVisitRequests: number;
  requested: number;
  accepted: number;
  rejected: number;
  cancelled: number;
  completed: number;
}
