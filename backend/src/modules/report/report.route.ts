
import { Router } from "express";

import { ReportController } from "./report.controller.js";

import {
  createReportSchema,
  reportIdSchema,
  reportQuerySchema,
  updateReportStatusSchema,
} from "./report.validation.js";

import authMiddleware from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";
import validateRequest from "../../middlewares/validate.middleware.js";

const router = Router();

// ============================================
// User Routes
// ============================================

// POST /api/v1/reports
router.post(
  "/",
  authMiddleware,
  roleMiddleware("USER", "ADMIN", "SUPER_ADMIN"),
  validateRequest(createReportSchema),
  ReportController.createReport,
);

// GET /api/v1/reports/my-reports
router.get(
  "/my-reports",
  authMiddleware,
  roleMiddleware("USER", "ADMIN", "SUPER_ADMIN"),
  validateRequest(reportQuerySchema),
  ReportController.getMyReports,
);

// GET /api/v1/reports/:reportId
router.get(
  "/:reportId",
  authMiddleware,
  roleMiddleware("USER", "ADMIN", "SUPER_ADMIN"),
  validateRequest(reportIdSchema),
  ReportController.getReportById,
);

// ============================================
// Admin Routes
// ============================================

// GET /api/v1/reports
router.get(
  "/",
  authMiddleware,
  roleMiddleware("ADMIN", "SUPER_ADMIN"),
  validateRequest(reportQuerySchema),
  ReportController.getAllReports,
);

// PATCH /api/v1/reports/:reportId/status
router.patch(
  "/:reportId/status",
  authMiddleware,
  roleMiddleware("ADMIN", "SUPER_ADMIN"),
  validateRequest(updateReportStatusSchema),
  ReportController.updateReportStatus,
);

export const ReportRoute = router;
