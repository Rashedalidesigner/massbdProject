import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid notification ID");

export const notificationIdSchema = z.object({
  params: z.object({
    notificationId: objectIdSchema,
  }),
});

export const notificationQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    isRead: z.enum(["true", "false"]).optional(),
  }),
});