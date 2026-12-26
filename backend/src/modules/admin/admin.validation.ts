
import { z } from "zod";

import {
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
  ADMIN_SYSTEM_ACTIONS,
} from "./admin.constant.js";

// ============================================
// COMMON SCHEMAS
// ============================================

const emptyObject = z.object({});

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
  search: z.string().trim().max(150).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

const dateRangeSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
}).superRefine((value, ctx) => {
  if (
    value.startDate &&
    value.endDate &&
    new Date(value.startDate) > new Date(value.endDate)
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["endDate"],
      message: "End date must be after start date",
    });
  }
});

const idParamsSchema = z.object({
  id: objectIdSchema,
});

// ============================================
// 1. USER MANAGEMENT
// ============================================

export const adminUsersQuerySchema = z.object({
  body: emptyObject.optional(),
  params: emptyObject.optional(),
  query: paginationSchema.extend({
    role: z.enum(ADMIN_USER_ROLES).optional(),
    status: z.enum(ADMIN_USER_STATUSES).optional(),
    isBlocked: z.coerce.boolean().optional(),
    isVerified: z.coerce.boolean().optional(),
    profession: z.string().trim().optional(),
    gender: z.string().trim().optional(),
  }),
});

export const adminUserIdSchema = z.object({
  body: emptyObject.optional(),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

export const updateUserStatusSchema = z.object({
  body: z.object({
    status: z.enum(ADMIN_USER_STATUSES),
    reason: z.string().trim().max(500).optional(),
  }),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

export const updateUserRoleSchema = z.object({
  body: z.object({
    role: z.enum(ADMIN_USER_ROLES),
    reason: z.string().trim().max(500).optional(),
  }),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

// ============================================
// 2. LISTING MANAGEMENT
// ============================================

export const adminListingsQuerySchema = z.object({
  body: emptyObject.optional(),
  params: emptyObject.optional(),
  query: paginationSchema.extend({
    status: z.enum(ADMIN_LISTING_STATUSES).optional(),
    listingType: z.enum([
      "BACHELOR_FLAT",
      "MESS_SEAT",
      "SUBLET",
      "HOSTEL",
    ]).optional(),
    district: z.string().trim().optional(),
    area: z.string().trim().optional(),
    ownerId: objectIdSchema.optional(),
    isVerified: z.coerce.boolean().optional(),
    minRent: z.coerce.number().min(0).optional(),
    maxRent: z.coerce.number().min(0).optional(),
    sort: z.enum(ADMIN_LISTING_SORT_OPTIONS).optional(),
  }).superRefine((value, ctx) => {
    if (
      value.minRent !== undefined &&
      value.maxRent !== undefined &&
      value.minRent > value.maxRent
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["maxRent"],
        message: "Maximum rent must be greater than minimum rent",
      });
    }
  }),
});

export const adminListingIdSchema = z.object({
  body: emptyObject.optional(),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

export const updateListingActionSchema = z.object({
  body: z.object({
    action: z.enum(ADMIN_LISTING_ACTIONS),
    reason: z.string().trim().max(500).optional(),
  }),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

// ============================================
// 3. BOOKING MANAGEMENT
// ============================================

export const adminBookingsQuerySchema = z.object({
  body: emptyObject.optional(),
  params: emptyObject.optional(),
  query: paginationSchema.extend({
    status: z.enum(ADMIN_BOOKING_STATUSES).optional(),
    seekerId: objectIdSchema.optional(),
    ownerId: objectIdSchema.optional(),
    listingId: objectIdSchema.optional(),
  }),
});

export const adminBookingIdSchema = z.object({
  body: emptyObject.optional(),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

export const updateBookingActionSchema = z.object({
  body: z.object({
    action: z.enum(ADMIN_BOOKING_ACTIONS),
    reason: z.string().trim().max(500).optional(),
  }),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

// ============================================
// 4. REPORT MANAGEMENT
// ============================================

export const adminReportsQuerySchema = z.object({
  body: emptyObject.optional(),
  params: emptyObject.optional(),
  query: paginationSchema.extend({
    type: z.enum(ADMIN_REPORT_TYPES).optional(),
    status: z.enum(ADMIN_REPORT_STATUSES).optional(),
    reason: z.enum(ADMIN_REPORT_REASONS).optional(),
    reporterId: objectIdSchema.optional(),
    targetId: objectIdSchema.optional(),
  }),
});

export const adminReportIdSchema = z.object({
  body: emptyObject.optional(),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

export const updateReportSchema = z.object({
  body: z.object({
    status: z.enum(ADMIN_REPORT_STATUSES),
    adminNote: z.string().trim().max(1000).optional(),
  }),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

// ============================================
// 5. ACTIVITY LOGS
// ============================================

export const adminActivityLogsQuerySchema = z.object({
  body: emptyObject.optional(),
  params: emptyObject.optional(),
  query: paginationSchema.extend({
    adminId: objectIdSchema.optional(),
    action: z.enum(ADMIN_ACTIVITY_ACTIONS).optional(),
    targetType: z.enum(ADMIN_ACTIVITY_TARGET_TYPES).optional(),
    targetId: objectIdSchema.optional(),
  }),
});

export const adminActivityLogIdSchema = z.object({
  body: emptyObject.optional(),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

// ============================================
// 6. REVIEW MANAGEMENT
// ============================================

export const adminReviewsQuerySchema = z.object({
  body: emptyObject.optional(),
  params: emptyObject.optional(),
  query: paginationSchema.extend({
    status: z.enum(ADMIN_REVIEW_STATUSES).optional(),
    rating: z.coerce.number().int().min(1).max(5).optional(),
    isHidden: z.coerce.boolean().optional(),
    isVerifiedVisit: z.coerce.boolean().optional(),
    reviewerId: objectIdSchema.optional(),
    ownerId: objectIdSchema.optional(),
    listingId: objectIdSchema.optional(),
  }),
});

export const adminReviewIdSchema = z.object({
  body: emptyObject.optional(),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

export const updateReviewActionSchema = z.object({
  body: z.object({
    action: z.enum(ADMIN_REVIEW_ACTIONS),
    reason: z.string().trim().max(500).optional(),
  }),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

// ============================================
// 7. NOTIFICATION MANAGEMENT
// ============================================

export const adminNotificationsQuerySchema = z.object({
  body: emptyObject.optional(),
  params: emptyObject.optional(),
  query: paginationSchema.extend({
    type: z.enum(ADMIN_NOTIFICATION_TYPES).optional(),
    recipientId: objectIdSchema.optional(),
    isRead: z.coerce.boolean().optional(),
  }),
});

export const adminNotificationIdSchema = z.object({
  body: emptyObject.optional(),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

// ============================================
// 8. ADMIN NOTIFICATION BROADCAST
// ============================================

export const sendAdminBroadcastSchema = z.object({
  body: z.object({
    target: z.enum(ADMIN_NOTIFICATION_TARGETS),

    userIds: z.array(objectIdSchema)
      .max(5000)
      .optional(),

    type: z.enum(ADMIN_NOTIFICATION_TYPES)
      .default("ADMIN_ANNOUNCEMENT"),

    title: z.string().trim().min(3).max(150),

    message: z.string().trim().min(3).max(1000),
  }).superRefine((value, ctx) => {
    if (
      value.target === "USERS" &&
      (!value.userIds || value.userIds.length === 0)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["userIds"],
        message: "User IDs are required when target is USERS",
      });
    }

    if (
      value.target !== "USERS" &&
      value.userIds?.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["userIds"],
        message: "User IDs are only allowed for USERS target",
      });
    }

    if (
      value.userIds &&
      new Set(value.userIds).size !== value.userIds.length
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["userIds"],
        message: "Duplicate user IDs are not allowed",
      });
    }
  }),
  params: emptyObject.optional(),
  query: emptyObject.optional(),
});

// ============================================
// 9. ANALYTICS
// ============================================

export const adminAnalyticsQuerySchema = z.object({
  body: emptyObject.optional(),
  params: emptyObject.optional(),
  query: z.object({
    period: z.enum(ADMIN_ANALYTICS_PERIODS).optional(),
    year: z.coerce.number().int().min(2000).max(2100).optional(),
    month: z.coerce.number().int().min(1).max(12).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
  }).superRefine((value, ctx) => {
    if (
      value.startDate &&
      value.endDate &&
      new Date(value.startDate) > new Date(value.endDate)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date must be after start date",
      });
    }
  }),
});

// ============================================
// 10. PLATFORM SETTINGS
// ============================================

export const updatePlatformSettingsSchema = z.object({
  body: z.object({
    platformName: z.string().trim().min(2).max(100).optional(),

    platformEmail: z.string().email().optional(),

    supportEmail: z.string().email().optional(),

    supportPhone: z.string().trim().max(30).optional(),

    maintenanceMode: z.boolean().optional(),

    allowRegistration: z.boolean().optional(),

    allowListingCreation: z.boolean().optional(),

    requireListingApproval: z.boolean().optional(),

    maxImagesPerListing: z.number().int().min(1).max(30).optional(),

    maxListingsPerUser: z.number().int().min(1).max(1000).optional(),

    commissionPercentage: z.number().min(0).max(100).optional(),
  }).refine(
    (value) => Object.keys(value).length > 0,
    "At least one setting must be provided",
  ),
  params: emptyObject.optional(),
  query: emptyObject.optional(),
});

// ============================================
// 11. SYSTEM MANAGEMENT
// ============================================

export const updateMaintenanceModeSchema = z.object({
  body: z.object({
    action: z.enum(ADMIN_SYSTEM_ACTIONS),
    message: z.string().trim().max(500).optional(),
  }),
  params: emptyObject.optional(),
  query: emptyObject.optional(),
});

// ============================================
// 12. WISHLIST MANAGEMENT
// ============================================

export const adminWishlistsQuerySchema = z.object({
  body: emptyObject.optional(),
  params: emptyObject.optional(),
  query: paginationSchema.extend({
    userId: objectIdSchema.optional(),
    listingId: objectIdSchema.optional(),
  }),
});

export const adminWishlistIdSchema = z.object({
  body: emptyObject.optional(),
  params: idParamsSchema,
  query: emptyObject.optional(),
});

// ============================================
// 13. VISIT REQUEST MANAGEMENT
// ============================================

export const adminVisitRequestsQuerySchema = z.object({
  body: emptyObject.optional(),
  params: emptyObject.optional(),
  query: paginationSchema.extend({
    status: z.enum([
      "REQUESTED",
      "ACCEPTED",
      "REJECTED",
      "CANCELLED",
      "COMPLETED",
    ]).optional(),
    seekerId: objectIdSchema.optional(),
    listingId: objectIdSchema.optional(),
  }),
});

export const adminVisitRequestIdSchema = z.object({
  body: emptyObject.optional(),
  params: idParamsSchema,
  query: emptyObject.optional(),
});
