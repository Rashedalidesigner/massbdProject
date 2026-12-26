
import { Router } from "express";

import { AnalyticsController } from "./analytics.controller.js";
import { analyticsQuerySchema } from "./analytics.validation.js";

import authMiddleware from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";
import validateRequest from "../../middlewares/validate.middleware.js";

const router = Router();

// All analytics routes require admin authentication
router.use(authMiddleware);
router.use(roleMiddleware("ADMIN", "SUPER_ADMIN"));

// Complete dashboard
router.get(
  "/dashboard",
  validateRequest(analyticsQuerySchema),
  AnalyticsController.getDashboard,
);

// Overview statistics
router.get(
  "/overview",
  validateRequest(analyticsQuerySchema),
  AnalyticsController.getOverviewStats,
);

// Monthly statistics
router.get(
  "/monthly",
  validateRequest(analyticsQuerySchema),
  AnalyticsController.getMonthlyStats,
);

// Recent users
router.get(
  "/recent-users",
  AnalyticsController.getRecentUsers,
);

// Recent listings
router.get(
  "/recent-listings",
  AnalyticsController.getRecentListings,
);

// Recent bookings
router.get(
  "/recent-bookings",
  AnalyticsController.getRecentBookings,
);

export const AnalyticsRoute = router;
