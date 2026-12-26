
import type { Request, Response, NextFunction } from "express";
import { BookingService } from "./booking.service.js";

const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const payload = res.locals.validated.body;

    const result = await BookingService.createBooking(
      req.user!,
      payload,
    );

    res.status(201).json({
      success: true,
      message: "Booking request created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = res.locals.validated.query;

    const result = await BookingService.getMyBookings(
      req.user!,
      query,
    );

    res.status(200).json({
      success: true,
      message: "Your bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getReceivedBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const query = res.locals.validated.query;

    const result = await BookingService.getReceivedBookings(
      req.user!,
      query,
    );

    res.status(200).json({
      success: true,
      message: "Received bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getBookingById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { bookingId } = res.locals.validated.params;

    const result = await BookingService.getBookingById(
      req.user!,
      bookingId,
    );

    res.status(200).json({
      success: true,
      message: "Booking retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const acceptBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { bookingId } = res.locals.validated.params;
    const { ownerResponse } = res.locals.validated.body;

    const result = await BookingService.acceptBooking(
      req.user!,
      bookingId,
      ownerResponse,
    );

    res.status(200).json({
      success: true,
      message: "Booking accepted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const rejectBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { bookingId } = res.locals.validated.params;
    const { ownerResponse } = res.locals.validated.body;

    const result = await BookingService.rejectBooking(
      req.user!,
      bookingId,
      ownerResponse,
    );

    res.status(200).json({
      success: true,
      message: "Booking rejected successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { bookingId } = res.locals.validated.params;

    const result = await BookingService.cancelBooking(
      req.user!,
      bookingId,
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const completeBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { bookingId } = res.locals.validated.params;

    const result = await BookingService.completeBooking(
      req.user!,
      bookingId,
    );

    res.status(200).json({
      success: true,
      message: "Booking completed successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const BookingController = {
  createBooking,
  getMyBookings,
  getReceivedBookings,
  getBookingById,
  acceptBooking,
  rejectBooking,
  cancelBooking,
  completeBooking,
};
