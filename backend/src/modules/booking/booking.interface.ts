
import type { Types } from "mongoose";

import type { BookingStatus } from "./booking.constant.js";

export interface IBooking {
  listing: Types.ObjectId;

  seeker: Types.ObjectId;

  owner: Types.ObjectId;

  requestedSeats: number;

  moveInDate: Date;

  message?: string;

  status: BookingStatus;

  ownerResponse?: string;

  respondedAt?: Date;

  cancelledAt?: Date;

  completedAt?: Date;

  createdAt: Date;

  updatedAt: Date;
}

export interface IBookingQuery {
  page?: number;
  limit?: number;
  status?: BookingStatus;
}
