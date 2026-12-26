
import { Router } from "express";

import { BookingController } from "./booking.controller.js";
import { BookingValidation } from "./booking.validation.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import validateRequest from "../../middlewares/validate.middleware.js";


const router = Router();

// All booking endpoints require authentication.
router.use(authMiddleware);

// Create a booking request.
router.post(
  "/",
  validateRequest(BookingValidation.createBookingSchema),
  BookingController.createBooking,
);

// Get bookings created by the logged-in seeker.
router.get(
  "/my-bookings",
  validateRequest(BookingValidation.bookingQuerySchema),
  BookingController.getMyBookings,
);

// Get booking requests received by the logged-in owner.
router.get(
  "/received",
  validateRequest(BookingValidation.bookingQuerySchema),
  BookingController.getReceivedBookings,
);

// Get a single booking.
router.get(
  "/:bookingId",
  validateRequest(BookingValidation.bookingIdSchema),
  BookingController.getBookingById,
);

// Accept a booking request.
router.patch(
  "/:bookingId/accept",
  validateRequest(BookingValidation.bookingActionSchema),
  BookingController.acceptBooking,
);

// Reject a booking request.
router.patch(
  "/:bookingId/reject",
  validateRequest(BookingValidation.bookingActionSchema),
  BookingController.rejectBooking,
);

// Cancel a booking request.
router.patch(
  "/:bookingId/cancel",
  validateRequest(BookingValidation.bookingIdSchema),
  BookingController.cancelBooking,
);

// Complete a confirmed booking.
router.patch(
  "/:bookingId/complete",
  validateRequest(BookingValidation.bookingIdSchema),
  BookingController.completeBooking,
);

export const BookingRoute =  router;
