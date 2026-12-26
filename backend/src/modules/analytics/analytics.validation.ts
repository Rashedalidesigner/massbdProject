
import { z } from "zod";

export const analyticsQuerySchema = z.object({
  query: z
    .object({
      year: z.coerce
        .number()
        .int()
        .min(2020)
        .max(2100)
        .optional(),

      startDate: z
        .string()
        .date("Invalid start date. Use YYYY-MM-DD")
        .optional(),

      endDate: z
        .string()
        .date("Invalid end date. Use YYYY-MM-DD")
        .optional(),
    })
    .strict()
    .refine(
      (data) => {
        if (data.startDate && data.endDate) {
          return data.startDate <= data.endDate;
        }

        return true;
      },
      {
        message: "End date must be after or equal to start date",
        path: ["endDate"],
      },
    )
    .refine(
      (data) => {
        // Year and custom date range cannot be used together.
        return !(
          data.year !== undefined &&
          (data.startDate || data.endDate)
        );
      },
      {
        message: "Use either year or custom date range, not both",
        path: ["year"],
      },
    ),
});
