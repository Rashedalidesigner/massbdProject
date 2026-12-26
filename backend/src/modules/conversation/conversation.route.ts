
import { Router } from "express";

import { ConversationController } from "./conversation.controller.js";

import { ConversationValidation } from "./conversation.validation.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import validateRequest from "../../middlewares/validate.middleware.js";


const router = Router();

// All conversation routes require authentication
router.use(authMiddleware);

// Create or get conversation
router.post(
  "/",
  validateRequest(
    ConversationValidation.createConversationSchema,
  ),
  ConversationController.createConversation,
);

// Get logged-in user's conversations
router.get(
  "/",
  validateRequest(
    ConversationValidation.conversationQuerySchema,
  ),
  ConversationController.getMyConversations,
);

// Block conversation
router.patch(
  "/:conversationId/block",
  validateRequest(
    ConversationValidation.conversationIdSchema,
  ),
  ConversationController.blockConversation,
);

// Unblock conversation
router.patch(
  "/:conversationId/unblock",
  validateRequest(
    ConversationValidation.conversationIdSchema,
  ),
  ConversationController.unblockConversation,
);

// Get conversation details
router.get(
  "/:conversationId",
  validateRequest(
    ConversationValidation.conversationIdSchema,
  ),
  ConversationController.getConversationById,
);

export const ConversationRoute = router;
