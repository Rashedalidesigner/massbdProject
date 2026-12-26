
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const createConversationSchema = z.object({
  body: z.object({
    participantId: objectIdSchema,
  }),
});

const conversationIdSchema = z.object({
  params: z.object({
    conversationId: objectIdSchema,
  }),
});

const conversationQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(20),
  }),
});

export const ConversationValidation = {
  createConversationSchema,
  conversationIdSchema,
  conversationQuerySchema,
};
