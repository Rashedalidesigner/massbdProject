import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID");

export const createVisitRequestSchema = z.object({
  body: z.object({
    listingId: objectIdSchema,

    visitDate: z.coerce.date().refine(
      (date) => date.getTime() > Date.now(),
      "Visit date must be in the future",
    ),

    message: z
      .string()
      .trim()
      .max(1000)
      .optional(),
  }),
});

export const visitRequestIdSchema = z.object({
  params: z.object({
    requestId: objectIdSchema,
  }),
});

export const rejectVisitRequestSchema = z.object({
  params: z.object({
    requestId: objectIdSchema,
  }),

  body: z.object({
    ownerResponse: z
      .string()
      .trim()
      .max(1000)
      .optional(),
  }),
});

export const completeVisitRequestSchema = z.object({
  params: z.object({
    requestId: objectIdSchema,
  }),
});