
import { Router } from "express";

import { AdminController } from "./admin.controller.js";

import {
  adminUsersQuerySchema,
  adminUserIdSchema,
  updateUserStatusSchema,
  updateUserRoleSchema,

  adminListingsQuerySchema,
  adminListingIdSchema,
  updateListingActionSchema,

  adminBookingsQuerySchema,
  adminBookingIdSchema,
  updateBookingActionSchema,

  adminReportsQuerySchema,
  adminReportIdSchema,
  updateReportSchema,

  adminActivityLogsQuerySchema,
  adminActivityLogIdSchema,

  adminReviewsQuerySchema,
  adminReviewIdSchema,
  updateReviewActionSchema,

  adminNotificationsQuerySchema,
  adminNotificationIdSchema,
  sendAdminBroadcastSchema,

  adminAnalyticsQuerySchema,

  updatePlatformSettingsSchema,

  updateMaintenanceModeSchema,

  adminWishlistsQuerySchema,
  adminWishlistIdSchema,

  adminVisitRequestsQuerySchema,
  adminVisitRequestIdSchema,
} from "./admin.validation.js";

import validateRequest from "../../middlewares/validate.middleware.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";

const router = Router();

// ============================================
// ADMIN AUTHORIZATION
// ============================================

router.use(
  authMiddleware,
  roleMiddleware("ADMIN", "SUPER_ADMIN"),
);

// ============================================
// 1. USER MANAGEMENT
// ============================================

// GET /admin/users
router.get(
  "/users",
  validateRequest(adminUsersQuerySchema),
  AdminController.getAllUsers,
);

// GET /admin/users/stats
router.get(
  "/users/stats",
  AdminController.getUserStats,
);

// GET /admin/users/:id
router.get(
  "/users/:id",
  validateRequest(adminUserIdSchema),
  AdminController.getUserById,
);

// PATCH /admin/users/:id/status
router.patch(
  "/users/:id/status",
  validateRequest(updateUserStatusSchema),
  AdminController.updateUserStatus,
);

// PATCH /admin/users/:id/role
router.patch(
  "/users/:id/role",
  validateRequest(updateUserRoleSchema),
  AdminController.updateUserRole,
);

// DELETE /admin/users/:id
router.delete(
  "/users/:id",
  validateRequest(adminUserIdSchema),
  AdminController.deleteUser,
);

// ============================================
// 2. LISTING MANAGEMENT
// ============================================

// GET /admin/listings
router.get(
  "/listings",
  validateRequest(adminListingsQuerySchema),
  AdminController.getAllListings,
);

// GET /admin/listings/stats
router.get(
  "/listings/stats",
  AdminController.getListingStats,
);

// GET /admin/listings/:id
router.get(
  "/listings/:id",
  validateRequest(adminListingIdSchema),
  AdminController.getListingById,
);

// PATCH /admin/listings/:id/action
router.patch(
  "/listings/:id/action",
  validateRequest(updateListingActionSchema),
  AdminController.updateListingAction,
);

// DELETE /admin/listings/:id
router.delete(
  "/listings/:id",
  validateRequest(adminListingIdSchema),
  AdminController.deleteListing,
);

// ============================================
// 3. BOOKING MANAGEMENT
// ============================================

// GET /admin/bookings
router.get(
  "/bookings",
  validateRequest(adminBookingsQuerySchema),
  AdminController.getAllBookings,
);

// GET /admin/bookings/stats
router.get(
  "/bookings/stats",
  AdminController.getBookingStats,
);

// GET /admin/bookings/:id
router.get(
  "/bookings/:id",
  validateRequest(adminBookingIdSchema),
  AdminController.getBookingById,
);

// PATCH /admin/bookings/:id/action
router.patch(
  "/bookings/:id/action",
  validateRequest(updateBookingActionSchema),
  AdminController.updateBookingAction,
);

// ============================================
// 4. REPORT MANAGEMENT
// ============================================

// GET /admin/reports
router.get(
  "/reports",
  validateRequest(adminReportsQuerySchema),
  AdminController.getAllReports,
);

// GET /admin/reports/stats
router.get(
  "/reports/stats",
  AdminController.getReportStats,
);

// GET /admin/reports/:id
router.get(
  "/reports/:id",
  validateRequest(adminReportIdSchema),
  AdminController.getReportById,
);

// PATCH /admin/reports/:id
router.patch(
  "/reports/:id",
  validateRequest(updateReportSchema),
  AdminController.updateReport,
);

// ============================================
// 5. ADMIN ACTIVITY LOGS
// ============================================

// GET /admin/activity-logs
router.get(
  "/activity-logs",
  validateRequest(adminActivityLogsQuerySchema),
  AdminController.getActivityLogs,
);

// GET /admin/activity-logs/:id
router.get(
  "/activity-logs/:id",
  validateRequest(adminActivityLogIdSchema),
  AdminController.getActivityLogById,
);

// ============================================
// 6. REVIEW MANAGEMENT
// ============================================

// GET /admin/reviews
router.get(
  "/reviews",
  validateRequest(adminReviewsQuerySchema),
  AdminController.getAllReviews,
);

// GET /admin/reviews/stats
router.get(
  "/reviews/stats",
  AdminController.getReviewStats,
);

// GET /admin/reviews/:id
router.get(
  "/reviews/:id",
  validateRequest(adminReviewIdSchema),
  AdminController.getReviewById,
);

// PATCH /admin/reviews/:id/action
router.patch(
  "/reviews/:id/action",
  validateRequest(updateReviewActionSchema),
  AdminController.updateReviewAction,
);

// ============================================
// 7. NOTIFICATION MANAGEMENT
// ============================================

// GET /admin/notifications
router.get(
  "/notifications",
  validateRequest(adminNotificationsQuerySchema),
  AdminController.getAllNotifications,
);

// GET /admin/notifications/stats
router.get(
  "/notifications/stats",
  AdminController.getNotificationStats,
);

// GET /admin/notifications/:id
router.get(
  "/notifications/:id",
  validateRequest(adminNotificationIdSchema),
  AdminController.getNotificationById,
);

// DELETE /admin/notifications/:id
router.delete(
  "/notifications/:id",
  validateRequest(adminNotificationIdSchema),
  AdminController.deleteNotification,
);

// ============================================
// 8. ADMIN NOTIFICATION BROADCAST
// ============================================

// POST /admin/notifications/broadcast
router.post(
  "/notifications/broadcast",
  validateRequest(sendAdminBroadcastSchema),
  AdminController.sendAdminBroadcast,
);

// ============================================
// 9. ANALYTICS & REPORTS
// Existing analytics implementation is preserved.
// ============================================

// GET /admin/analytics/summary
router.get(
  "/analytics/summary",
  validateRequest(adminAnalyticsQuerySchema),
  (_req, res) => {
    res.status(501).json({ message: "Analytics summary is not available" });
  },
);

// GET /admin/analytics/monthly
router.get(
  "/analytics/monthly",
  validateRequest(adminAnalyticsQuerySchema),
  AdminController.getMonthlyAnalytics,
);

// GET /admin/analytics/recent-users
router.get(
  "/analytics/recent-users",
  validateRequest(adminAnalyticsQuerySchema),
  AdminController.getRecentUsers,
);

// GET /admin/analytics/recent-listings
router.get(
  "/analytics/recent-listings",
  validateRequest(adminAnalyticsQuerySchema),
  AdminController.getRecentListings,
);

// GET /admin/analytics/recent-bookings
router.get(
  "/analytics/recent-bookings",
  validateRequest(adminAnalyticsQuerySchema),
  AdminController.getRecentBookings,
);

// ============================================
// 10. PLATFORM SETTINGS
// ============================================

// GET /admin/settings
router.get(
  "/settings",
  AdminController.getPlatformSettings,
);

// PATCH /admin/settings
router.patch(
  "/settings",
  validateRequest(updatePlatformSettingsSchema),
  AdminController.updatePlatformSettings,
);

// ============================================
// 11. SYSTEM MANAGEMENT
// ============================================

// GET /admin/system
router.get(
  "/system",
  AdminController.getSystemInfo,
);

// PATCH /admin/system/maintenance
router.patch(
  "/system/maintenance",
  validateRequest(updateMaintenanceModeSchema),
  AdminController.updateMaintenanceMode,
);

// ============================================
// 12. WISHLIST MANAGEMENT
// ============================================

// GET /admin/wishlists
router.get(
  "/wishlists",
  validateRequest(adminWishlistsQuerySchema),
  AdminController.getAllWishlists,
);

// GET /admin/wishlists/stats
router.get(
  "/wishlists/stats",
  AdminController.getWishlistStats,
);

// GET /admin/wishlists/:id
router.get(
  "/wishlists/:id",
  validateRequest(adminWishlistIdSchema),
  AdminController.getWishlistById,
);

// DELETE /admin/wishlists/:id
router.delete(
  "/wishlists/:id",
  validateRequest(adminWishlistIdSchema),
  AdminController.deleteWishlist,
);

// ============================================
// 13. VISIT REQUEST MANAGEMENT
// ============================================

// GET /admin/visit-requests
router.get(
  "/visit-requests",
  validateRequest(adminVisitRequestsQuerySchema),
  AdminController.getAllVisitRequests,
);

// GET /admin/visit-requests/stats
router.get(
  "/visit-requests/stats",
  AdminController.getVisitRequestStats,
);

// GET /admin/visit-requests/:id
router.get(
  "/visit-requests/:id",
  validateRequest(adminVisitRequestIdSchema),
  AdminController.getVisitRequestById,
);

export default router;
