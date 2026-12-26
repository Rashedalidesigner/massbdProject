
import mongoose, { Schema, type Model } from "mongoose";

import type { IBooking } from "./booking.interface.js";

import { BOOKING_STATUS } from "./booking.constant.js";

const bookingSchema = new Schema<IBooking>(
  {
    listing: {
      type: Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
      index: true,
    },

    seeker: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    requestedSeats: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },

    moveInDate: {
      type: Date,
      required: true,
    },

    message: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: BOOKING_STATUS,
      default: "PENDING",
      required: true,
      index: true,
    },

    ownerResponse: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    respondedAt: {
      type: Date,
      default: null,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Query indexes
bookingSchema.index({
  seeker: 1,
  status: 1,
  createdAt: -1,
});

bookingSchema.index({
  owner: 1,
  status: 1,
  createdAt: -1,
});

bookingSchema.index({
  listing: 1,
  status: 1,
});

// Prevent duplicate active booking requests
bookingSchema.index(
  {
    listing: 1,
    seeker: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      status: {
        $in: ["PENDING", "CONFIRMED"],
      },
    },
  },
);

export const Booking: Model<IBooking> =
  (mongoose.models.Booking as Model<IBooking>) ||
  mongoose.model<IBooking>("Booking", bookingSchema);
