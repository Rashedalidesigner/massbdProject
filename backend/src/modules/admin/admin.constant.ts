
export const ADMIN_ROLES = ["ADMIN", "SUPER_ADMIN"] as const;

// ============================================
// USER MANAGEMENT
// ============================================

export const ADMIN_USER_ROLES = [
  "USER",
  "ADMIN",
  "SUPER_ADMIN",
] as const;

export const ADMIN_USER_STATUSES = [
  "ACTIVE",
  "BLOCKED",
  "DELETED",
  "VERIFIED",
  "UNVERIFIED",
] as const;

// ============================================
// LISTING MANAGEMENT
// ============================================

export const ADMIN_LISTING_STATUSES = [
  "DRAFT",
  "PENDING_APPROVAL",
  "AVAILABLE",
  "BOOKED",
  "RENTED_OUT",
  "CLOSED",
] as const;

export const ADMIN_LISTING_ACTIONS = [
  "APPROVE",
  "REJECT",
  "VERIFY",
  "UNVERIFY",
  "CLOSE",
  "REOPEN",
] as const;

export const ADMIN_LISTING_SORT_OPTIONS = [
  "newest",
  "oldest",
  "most_viewed",
  "rent_low",
  "rent_high",
] as const;

// ============================================
// BOOKING MANAGEMENT
// ============================================

export const ADMIN_BOOKING_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "REJECTED",
  "CANCELLED",
  "COMPLETED",
] as const;

export const ADMIN_BOOKING_ACTIONS = [
  "CANCEL",
  "COMPLETE",
] as const;

// ============================================
// REPORT MANAGEMENT
// ============================================

export const ADMIN_REPORT_TYPES = [
  "LISTING",
  "USER",
  "FRAUD",
  "SPAM",
  "INAPPROPRIATE_CONTENT",
  "OTHER",
] as const;

export const ADMIN_REPORT_STATUSES = [
  "PENDING",
  "UNDER_REVIEW",
  "RESOLVED",
  "REJECTED",
] as const;

export const ADMIN_REPORT_REASONS = [
  "FAKE_LISTING",
  "WRONG_INFORMATION",
  "SCAM_OR_FRAUD",
  "HARASSMENT",
  "SPAM",
  "INAPPROPRIATE_CONTENT",
  "DUPLICATE_LISTING",
  "OTHER",
] as const;

// ============================================
// ACTIVITY LOG MANAGEMENT
// ============================================

export const ADMIN_ACTIVITY_ACTIONS = [
  "USER_BLOCKED",
  "USER_UNBLOCKED",
  "USER_VERIFIED",
  "USER_UNVERIFIED",
  "USER_ROLE_UPDATED",
  "USER_DELETED",

  "LISTING_APPROVED",
  "LISTING_REJECTED",
  "LISTING_VERIFIED",
  "LISTING_UNVERIFIED",
  "LISTING_CLOSED",
  "LISTING_REOPENED",
  "LISTING_DELETED",

  "BOOKING_CANCELLED",
  "BOOKING_COMPLETED",

  "REPORT_REVIEWED",
  "REPORT_RESOLVED",
  "REPORT_REJECTED",

  "REVIEW_HIDDEN",
  "REVIEW_RESTORED",
  "REVIEW_DELETED",

  "NOTIFICATION_SENT",
  "NOTIFICATION_DELETED",

  "WISHLIST_DELETED",

  "VISIT_REQUEST_REVIEWED",

  "SETTINGS_UPDATED",
  "MAINTENANCE_MODE_UPDATED",

  "SYSTEM_ACTION",
] as const;

export const ADMIN_ACTIVITY_TARGET_TYPES = [
  "USER",
  "LISTING",
  "BOOKING",
  "REPORT",
  "REVIEW",
  "NOTIFICATION",
  "WISHLIST",
  "VISIT_REQUEST",
  "SETTINGS",
  "SYSTEM",
] as const;

// ============================================
// REVIEW MANAGEMENT
// ============================================

export const ADMIN_REVIEW_STATUSES = [
  "VISIBLE",
  "HIDDEN",
  "DELETED",
] as const;

export const ADMIN_REVIEW_ACTIONS = [
  "HIDE",
  "RESTORE",
  "DELETE",
] as const;

// ============================================
// NOTIFICATION MANAGEMENT
// ============================================

export const ADMIN_NOTIFICATION_TYPES = [
  "NEW_LISTING",
  "VISIT_REQUEST",
  "VISIT_ACCEPTED",
  "VISIT_REJECTED",
  "VISIT_CANCELLED",
  "VISIT_COMPLETED",
  "NEW_MESSAGE",
  "BOOKING_CREATED",
  "BOOKING_CONFIRMED",
  "BOOKING_REJECTED",
  "BOOKING_CANCELLED",
  "SYSTEM",
  "ADMIN_ANNOUNCEMENT",
] as const;

export const ADMIN_NOTIFICATION_TARGETS = [
  "ALL_USERS",
  "USERS",
  "ADMINS",
] as const;

// ============================================
// ANALYTICS
// ============================================

export const ADMIN_ANALYTICS_PERIODS = [
  "7d",
  "30d",
  "90d",
  "6m",
  "1y",
  "all",
] as const;

export const ADMIN_ANALYTICS_METRICS = [
  "users",
  "listings",
  "bookings",
  "reports",
  "reviews",
  "revenue",
] as const;

// ============================================
// PLATFORM SETTINGS
// ============================================

export const PLATFORM_SETTING_KEYS = [
  "platformName",
  "platformEmail",
  "supportEmail",
  "supportPhone",
  "maintenanceMode",
  "allowRegistration",
  "allowListingCreation",
  "requireListingApproval",
  "maxImagesPerListing",
  "maxListingsPerUser",
  "commissionPercentage",
] as const;

// ============================================
// SYSTEM MANAGEMENT
// ============================================

export const ADMIN_SYSTEM_ACTIONS = [
  "ENABLE_MAINTENANCE",
  "DISABLE_MAINTENANCE",
] as const;

export const ADMIN_SYSTEM_STATUSES = [
  "OPERATIONAL",
  "MAINTENANCE",
] as const;

// ============================================
// COMMON MESSAGES
// ============================================

export const ADMIN_MESSAGES = {
  USER_NOT_FOUND: "User not found",
  LISTING_NOT_FOUND: "Listing not found",
  BOOKING_NOT_FOUND: "Booking not found",
  REPORT_NOT_FOUND: "Report not found",
  REVIEW_NOT_FOUND: "Review not found",
  NOTIFICATION_NOT_FOUND: "Notification not found",
  WISHLIST_NOT_FOUND: "Wishlist not found",
  VISIT_REQUEST_NOT_FOUND: "Visit request not found",

  SUPER_ADMIN_REQUIRED: "Super admin permission required",
  INVALID_ACTION: "Invalid admin action",
  INVALID_STATUS: "Invalid status",

  USER_UPDATED: "User updated successfully",
  LISTING_UPDATED: "Listing updated successfully",
  BOOKING_UPDATED: "Booking updated successfully",
  REPORT_UPDATED: "Report updated successfully",
  REVIEW_UPDATED: "Review updated successfully",
  NOTIFICATION_SENT: "Notification sent successfully",
  SETTINGS_UPDATED: "Settings updated successfully",
  MAINTENANCE_UPDATED: "Maintenance mode updated successfully",
} as const;
