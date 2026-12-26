import { Router } from "express";

import authMiddleware from "../../middlewares/auth.middleware.js";
import validateRequest from "../../middlewares/validate.middleware.js";

import { NotificationController } from "./notification.controller.js";

import {
  notificationIdSchema,
  notificationQuerySchema,
} from "./notification.validation.js";

const router = Router();

// All notification routes require authentication
router.use(authMiddleware);

// GET /api/v1/notifications
router.get(
  "/",
  validateRequest(notificationQuerySchema),
  NotificationController.getMyNotifications,
);

// GET /api/v1/notifications/unread-count
router.get(
  "/unread-count",
  NotificationController.getUnreadCount,
);

// PATCH /api/v1/notifications/read-all
router.patch(
  "/read-all",
  NotificationController.markAllAsRead,
);

// DELETE /api/v1/notifications/delete-all
router.delete(
  "/delete-all",
  NotificationController.deleteAllNotifications,
);

// PATCH /api/v1/notifications/:notificationId/read
router.patch(
  "/:notificationId/read",
  validateRequest(notificationIdSchema),
  NotificationController.markAsRead,
);

// DELETE /api/v1/notifications/:notificationId
router.delete(
  "/:notificationId",
  validateRequest(notificationIdSchema),
  NotificationController.deleteNotification,
);

export const NotificationRoute = router;