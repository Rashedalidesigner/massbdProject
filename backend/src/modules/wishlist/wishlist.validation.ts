import { z } from "zod";

export const listingIdSchema = z.object({
  params: z.object({
    listingId: z.string().regex(
      /^[0-9a-fA-F]{24}$/,
      "Invalid listing ID",
    ),
  }),
});