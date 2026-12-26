
import { z } from "zod";
import { BOOKING_STATUS } from "./booking.constant.js";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const createBookingSchema = z.object({
  body: z.object({
    listingId: objectIdSchema,
    requestedSeats: z.coerce.number().int().min(1).max(20),
    moveInDate: z.coerce
      .date()
      .refine(
        (date) => date.getTime() > Date.now(),
        "Move-in date must be in the future",
      ),
    message: z.string().trim().max(1000).optional(),
  }),
});

const bookingIdSchema = z.object({
  params: z.object({
    bookingId: objectIdSchema,
  }),
});

const bookingQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    status: z.enum(BOOKING_STATUS).optional(),
  }),
});

const bookingActionSchema = z.object({
  params: z.object({
    bookingId: objectIdSchema,
  }),
  body: z.object({
    ownerResponse: z.string().trim().max(1000).optional(),
  }),
});

export const BookingValidation = {
  createBookingSchema,
  bookingIdSchema,
  bookingQuerySchema,
  bookingActionSchema,
};
