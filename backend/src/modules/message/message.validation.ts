import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

// Send message
const sendMessageSchema = z.object({
  body: z
    .object({
      conversationId: objectIdSchema,
      type: z.enum(["TEXT", "IMAGE", "FILE"]).default("TEXT"),
      content: z.string().trim().max(5000).optional(),
      fileUrl: z.string().url("Invalid file URL").optional(),
      filePublicId: z.string().trim().optional(),
    })
    .superRefine((data, ctx) => {
      if (data.type === "TEXT" && !data.content) {
        ctx.addIssue({
          code: "custom",
          path: ["content"],
          message: "Text message content is required",
        });
      }

      if (
        (data.type === "IMAGE" || data.type === "FILE") &&
        !data.fileUrl
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["fileUrl"],
          message: "File URL is required",
        });
      }
    }),
});

// Get messages
const getMessagesSchema = z.object({
  params: z.object({
    conversationId: objectIdSchema,
  }),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  }),
});

// Message ID
const messageIdSchema = z.object({
  params: z.object({
    messageId: objectIdSchema,
  }),
});

// Conversation ID
const readMessagesSchema = z.object({
  params: z.object({
    conversationId: objectIdSchema,
  }),
});

export const MessageValidation = {
  sendMessageSchema,
  getMessagesSchema,
  messageIdSchema,
  readMessagesSchema,
};