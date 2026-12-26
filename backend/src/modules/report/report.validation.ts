
import { z } from "zod";

import {
  REPORT_REASONS,
  REPORT_STATUSES,
  REPORT_TYPES,
} from "./report.constant.js";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

export const createReportSchema = z.object({
  body: z
    .object({
      targetType: z.enum(["LISTING", "USER"]),

      targetId: objectIdSchema,

      type: z.enum(REPORT_TYPES),

      reason: z.enum(REPORT_REASONS),

      description: z
        .string()
        .trim()
        .min(10, "Description must be at least 10 characters")
        .max(2000, "Description cannot exceed 2000 characters"),

      evidence: z
        .array(
          z.object({
            url: z.string().url("Invalid evidence URL"),
            publicId: z.string().min(1),
          }),
        )
        .max(5, "Maximum 5 evidence files allowed")
        .optional(),
    })
    .strict(),
});

export const reportIdSchema = z.object({
  params: z.object({
    reportId: objectIdSchema,
  }),
});

export const reportQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),

    status: z.enum(REPORT_STATUSES).optional(),

    targetType: z.enum(["LISTING", "USER"]).optional(),
  }),
});

export const updateReportStatusSchema = z.object({
  params: z.object({
    reportId: objectIdSchema,
  }),

  body: z
    .object({
      status: z.enum(["UNDER_REVIEW", "RESOLVED", "REJECTED"]),

      adminNote: z
        .string()
        .trim()
        .max(1000, "Admin note cannot exceed 1000 characters")
        .optional(),
    })
    .strict(),
});
