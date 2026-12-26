
import mongoose, { Types } from "mongoose";

import { Booking } from "./booking.model.js";
import { Listing } from "../listing/listing.model.js";

import type { IAuthUser } from "../auth/auth.interface.js";
import type { IBookingQuery } from "./booking.interface.js";
import AppError from "../../utils/AppError.js";



interface ICreateBookingPayload {
  listingId: string;
  requestedSeats: number;
  moveInDate: Date;
  message?: string;
}

interface IBookingActionPayload {
  ownerResponse?: string;
}

const validateObjectId = (id: string): void => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid ID");
  }
};

const getPagination = (query: IBookingQuery) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const getMyBookings = async (
  user: IAuthUser,
  query: IBookingQuery,
) => {
  const { page, limit, skip } = getPagination(query);

  const filter: Record<string, unknown> = {
    seeker: new Types.ObjectId(user.userId),
  };

  if (query.status) {
    filter.status = query.status;
  }

  const [data, total] = await Promise.all([
    Booking.find(filter)
      .populate("listing", "title rent location images status")
      .populate("owner", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Booking.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getReceivedBookings = async (
  user: IAuthUser,
  query: IBookingQuery,
) => {
  const { page, limit, skip } = getPagination(query);

  const filter: Record<string, unknown> = {
    owner: new Types.ObjectId(user.userId),
  };

  if (query.status) {
    filter.status = query.status;
  }

  const [data, total] = await Promise.all([
    Booking.find(filter)
      .populate("listing", "title rent location images status")
      .populate("seeker", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Booking.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const createBooking = async (
  user: IAuthUser,
  payload: ICreateBookingPayload,
) => {
  validateObjectId(payload.listingId);

  if (payload.moveInDate.getTime() <= Date.now()) {
    throw new AppError(400, "Move-in date must be in the future");
  }

  const session = await mongoose.startSession();

  try {
    let createdBooking: unknown;

    await session.withTransaction(async () => {
      const listing = await Listing.findById(payload.listingId)
        .session(session);

      if (!listing) {
        throw new AppError(404, "Listing not found");
      }

      if (listing.owner.toString() === user.userId) {
        throw new AppError(400, "You cannot book your own listing");
      }

      if (
        listing.status !== "AVAILABLE" ||
        !listing.isVerified
      ) {
        throw new AppError(400, "Listing is not available for booking");
      }

      if (listing.availableSeats < payload.requestedSeats) {
        throw new AppError(400, "Not enough available seats");
      }

      const existingBooking = await Booking.findOne({
        listing: listing._id,
        seeker: new Types.ObjectId(user.userId),
        status: { $in: ["PENDING", "CONFIRMED"] },
      }).session(session);

      if (existingBooking) {
        throw new AppError(
          409,
          "You already have an active booking for this listing",
        );
      }

      const [booking] = await Booking.create(
        [
          {
            listing: listing._id,
            seeker: new Types.ObjectId(user.userId),
            owner: listing.owner,
            requestedSeats: payload.requestedSeats,
            moveInDate: payload.moveInDate,
            message: payload.message,
            status: "PENDING",
          },
        ],
        { session },
      );

      createdBooking = booking;
    });

    return createdBooking;
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError(
        409,
        "You already have an active booking for this listing",
      );
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

const getBookingById = async (
  user: IAuthUser,
  bookingId: string,
) => {
  validateObjectId(bookingId);

  const booking = await Booking.findById(bookingId)
    .populate("listing")
    .populate("seeker", "name email")
    .populate("owner", "name email")
    .lean();

  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  const userId = user.userId;

  if (
    booking.seeker._id.toString() !== userId &&
    booking.owner._id.toString() !== userId
  ) {
    throw new AppError(403, "You are not allowed to view this booking");
  }

  return booking;
};

const acceptBooking = async (
  user: IAuthUser,
  bookingId: string,
  payload: IBookingActionPayload = {},
) => {
  validateObjectId(bookingId);

  const session = await mongoose.startSession();

  try {
    let updatedBooking: unknown;

    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: bookingId,
        owner: new Types.ObjectId(user.userId),
        status: "PENDING",
      }).session(session);

      if (!booking) {
        throw new AppError(
          404,
          "Pending booking not found or already processed",
        );
      }

      // Atomically reserve seats.
      const listing = await Listing.findOneAndUpdate(
        {
          _id: booking.listing,
          owner: new Types.ObjectId(user.userId),
          status: "AVAILABLE",
          isVerified: true,
          availableSeats: {
            $gte: booking.requestedSeats,
          },
        },
        {
          $inc: {
            availableSeats: -booking.requestedSeats,
          },
        },
        {
          new: true,
          session,
        },
      );

      if (!listing) {
        throw new AppError(
          409,
          "Listing is no longer available or has insufficient seats",
        );
      }

      if (listing.availableSeats === 0) {
        await Listing.updateOne(
          {
            _id: listing._id,
            status: "AVAILABLE",
          },
          {
            $set: {
              status: "BOOKED",
            },
          },
          { session },
        );
      }

      booking.status = "CONFIRMED";
      booking.ownerResponse = payload.ownerResponse;
      booking.respondedAt = new Date();

      await booking.save({ session });

      updatedBooking = booking;
    });

    return updatedBooking;
  } finally {
    await session.endSession();
  }
};

const rejectBooking = async (
  user: IAuthUser,
  bookingId: string,
  payload: IBookingActionPayload = {},
) => {
  validateObjectId(bookingId);

  const booking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      owner: new Types.ObjectId(user.userId),
      status: "PENDING",
    },
    {
      $set: {
        status: "REJECTED",
        ownerResponse: payload.ownerResponse,
        respondedAt: new Date(),
      },
    },
    { new: true },
  );

  if (!booking) {
    throw new AppError(
      404,
      "Pending booking not found or already processed",
    );
  }

  return booking;
};

const cancelBooking = async (
  user: IAuthUser,
  bookingId: string,
) => {
  validateObjectId(bookingId);

  const session = await mongoose.startSession();

  try {
    let cancelledBooking: unknown;

    await session.withTransaction(async () => {
      const booking = await Booking.findOne({
        _id: bookingId,
        seeker: new Types.ObjectId(user.userId),
        status: { $in: ["PENDING", "CONFIRMED"] },
      }).session(session);

      if (!booking) {
        throw new AppError(
          404,
          "Active booking not found or already processed",
        );
      }

      const previousStatus = booking.status;

      if (previousStatus === "CONFIRMED") {
        const listing = await Listing.findOneAndUpdate(
          {
            _id: booking.listing,
            status: { $in: ["AVAILABLE", "BOOKED"] },
            $expr: {
              $lte: [
                { $add: ["$availableSeats", booking.requestedSeats] },
                "$totalSeats",
              ],
            },
          },
          {
            $inc: {
              availableSeats: booking.requestedSeats,
            },
            $set: {
              status: "AVAILABLE",
            },
          },
          {
            new: true,
            session,
          },
        );

        if (!listing) {
          throw new AppError(
            409,
            "Unable to release reserved seats. Please contact support.",
          );
        }
      }

      booking.status = "CANCELLED";
      booking.cancelledAt = new Date();

      await booking.save({ session });

      cancelledBooking = booking;
    });

    return cancelledBooking;
  } finally {
    await session.endSession();
  }
};

const completeBooking = async (
  user: IAuthUser,
  bookingId: string,
) => {
  validateObjectId(bookingId);

  const booking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      owner: new Types.ObjectId(user.userId),
      status: "CONFIRMED",
    },
    {
      $set: {
        status: "COMPLETED",
        completedAt: new Date(),
      },
    },
    { new: true },
  );

  if (!booking) {
    throw new AppError(
      404,
      "Confirmed booking not found or already processed",
    );
  }

  return booking;
};

export const BookingService = {
  createBooking,
  getMyBookings,
  getReceivedBookings,
  getBookingById,
  acceptBooking,
  rejectBooking,
  cancelBooking,
  completeBooking,
};
