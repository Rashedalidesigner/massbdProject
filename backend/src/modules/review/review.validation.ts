
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  rating: z.coerce.number().int().min(1).max(5).optional(),

  isVerifiedVisit: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),

  search: z.string().trim().max(200).optional(),

  sortBy: z.enum([
    "newest",
    "oldest",
    "highest_rating",
    "lowest_rating",
  ]).default("newest"),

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

const emptyObject = z.object({});

export const createReviewSchema = z.object({
  body: z.object({
    listingId: objectIdSchema,
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().min(5).max(2000),
  }),
  params: emptyObject.optional(),
  query: emptyObject.optional(),
});

export const updateReviewSchema = z.object({
  body: z.object({
    rating: z.number().int().min(1).max(5).optional(),
    comment: z.string().trim().min(5).max(2000).optional(),
  }).refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required",
  ),
  params: z.object({
    id: objectIdSchema,
  }),
  query: emptyObject.optional(),
});

export const reviewIdSchema = z.object({
  body: emptyObject.optional(),
  params: z.object({
    id: objectIdSchema,
  }),
  query: emptyObject.optional(),
});

export const listingReviewQuerySchema = z.object({
  body: emptyObject.optional(),
  params: z.object({
    listingId: objectIdSchema,
  }),
  query: paginationSchema,
});

export const myReviewsQuerySchema = z.object({
  body: emptyObject.optional(),
  params: emptyObject.optional(),
  query: paginationSchema,
});

export const receivedReviewsQuerySchema = z.object({
  body: emptyObject.optional(),
  params: emptyObject.optional(),
  query: paginationSchema,
});

export const listingReviewStatsSchema = z.object({
  body: emptyObject.optional(),
  params: z.object({
    listingId: objectIdSchema,
  }),
  query: emptyObject.optional(),
});
