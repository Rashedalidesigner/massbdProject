import { Router } from "express";

import { MessageController } from "./message.controller.js";
import { MessageValidation } from "./message.validation.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import validateRequest from "../../middlewares/validate.middleware.js";


const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Send message
router.post(
  "/",
  validateRequest(MessageValidation.sendMessageSchema),
  MessageController.sendMessage,
);

// Get all unread counts
router.get(
  "/unread-count",
  MessageController.getMyUnreadCounts,
);

// Get conversation unread count
router.get(
  "/:conversationId/unread-count",
  validateRequest(MessageValidation.readMessagesSchema),
  MessageController.getConversationUnreadCount,
);

// Mark messages as read
router.patch(
  "/:conversationId/read",
  validateRequest(MessageValidation.readMessagesSchema),
  MessageController.markMessagesAsRead,
);

// Get conversation messages
router.get(
  "/:conversationId",
  validateRequest(MessageValidation.getMessagesSchema),
  MessageController.getMessages,
);

// Delete message for self
router.delete(
  "/:messageId",
  validateRequest(MessageValidation.messageIdSchema),
  MessageController.deleteMessage,
);

export const MessageRoute = router;