
import { Types } from "mongoose";


import AppError from "../../utils/AppError.js";

import type { IAuthUser } from "../auth/auth.interface.js";
import { Listing } from "../listing/listing.model.js";
import { VisitRequest } from "./visitRequest.model.js";

const createVisitRequest = async (
  user: IAuthUser,
  payload: {
    listingId: string;
    visitDate: Date;
    message?: string;
  },
) => {
  const seekerId = new Types.ObjectId(user.userId);

  const listing = await Listing.findOne({
    _id: payload.listingId,
    status: "AVAILABLE",
    isVerified: true,
    availableSeats: { $gt: 0 },
  }).select("_id owner availableFrom");

  if (!listing) {
    throw new AppError(404, "Available listing not found");
  }

  // Owner cannot request a visit to their own listing.
  if (listing.owner.toString() === seekerId.toString()) {
    throw new AppError(
      403,
      "You cannot request a visit to your own listing",
    );
  }

  if (
    listing.availableFrom &&
    payload.visitDate < listing.availableFrom
  ) {
    throw new AppError(
      400,
      "Visit date cannot be before listing availability",
    );
  }

  // Prevent duplicate active requests.
  const existingRequest = await VisitRequest.findOne({
    seeker: seekerId,
    listing: listing._id,
    status: {
      $in: ["REQUESTED", "ACCEPTED"],
    },
  });

  if (existingRequest) {
    throw new AppError(
      409,
      "You already have an active visit request for this listing",
    );
  }

  const visitRequest = await VisitRequest.create({
    seeker: seekerId,
    listing: listing._id,
    visitDate: payload.visitDate,
    message: payload.message,
  });

  return visitRequest;
};

// Seeker dashboard.
const getMyVisitRequests = async (user: IAuthUser) => {
  const requests = await VisitRequest.find({
    seeker: new Types.ObjectId(user.userId),
  })
    .populate({
      path: "listing",
      select: "+location.address title listingType location rent images status",
      populate: {
        path: "owner",
        select: "name",
      },
    })
    .sort({ createdAt: -1 });

  return requests.map((request) => {
    const result = request.toObject();

    // Exact address is visible only after owner accepts.
    if (result.status !== "ACCEPTED") {
      const listing = result.listing as unknown as {
        location?: {
          address?: string;
        };
      } | null;

      if (listing?.location) {
        delete listing.location.address;
      }
    }

    return result;
  });
};

// Owner dashboard.
const getReceivedVisitRequests = async (user: IAuthUser) => {
  const ownerId = new Types.ObjectId(user.userId);

  const ownerListings = await Listing.find({
    owner: ownerId,
  }).select("_id");

  const listingIds = ownerListings.map((listing) => listing._id);

  const requests = await VisitRequest.find({
    listing: { $in: listingIds },
  })
    .populate({
      path: "seeker",
      select: "name email",
    })
    .populate({
      path: "listing",
      select: "+location.address title listingType location rent images status",
    })
    .sort({ createdAt: -1 });

  return requests;
};

// Accept request by listing owner.
const acceptVisitRequest = async (
  user: IAuthUser,
  requestId: string,
  ownerResponse?: string,
) => {
  const ownerId = new Types.ObjectId(user.userId);

  const request = await VisitRequest.findById(requestId);

  if (!request) {
    throw new AppError(404, "Visit request not found");
  }

  const listing = await Listing.findOne({
    _id: request.listing,
    owner: ownerId,
  }).select("_id");

  if (!listing) {
    throw new AppError(
      403,
      "You are not authorized to accept this request",
    );
  }

  const updatedRequest = await VisitRequest.findOneAndUpdate(
    {
      _id: request._id,
      status: "REQUESTED",
    },
    {
      $set: {
        status: "ACCEPTED",
        ownerResponse,
        respondedAt: new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedRequest) {
    throw new AppError(
      409,
      "This request has already been processed",
    );
  }

  return updatedRequest;
};

// Reject request by listing owner.
const rejectVisitRequest = async (
  user: IAuthUser,
  requestId: string,
  ownerResponse?: string,
) => {
  const ownerId = new Types.ObjectId(user.userId);

  const request = await VisitRequest.findById(requestId);

  if (!request) {
    throw new AppError(404, "Visit request not found");
  }

  const listing = await Listing.findOne({
    _id: request.listing,
    owner: ownerId,
  }).select("_id");

  if (!listing) {
    throw new AppError(
      403,
      "You are not authorized to reject this request",
    );
  }

  const updatedRequest = await VisitRequest.findOneAndUpdate(
    {
      _id: request._id,
      status: "REQUESTED",
    },
    {
      $set: {
        status: "REJECTED",
        ownerResponse,
        respondedAt: new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedRequest) {
    throw new AppError(
      409,
      "This request has already been processed",
    );
  }

  return updatedRequest;
};

// Seeker cancels their own request.
const cancelVisitRequest = async (
  user: IAuthUser,
  requestId: string,
) => {
  const updatedRequest = await VisitRequest.findOneAndUpdate(
    {
      _id: requestId,
      seeker: new Types.ObjectId(user.userId),
      status: {
        $in: ["REQUESTED", "ACCEPTED"],
      },
    },
    {
      $set: {
        status: "CANCELLED",
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedRequest) {
    throw new AppError(
      404,
      "Active visit request not found",
    );
  }

  return updatedRequest;
};

// Owner marks an accepted visit as completed.
const completeVisitRequest = async (
  user: IAuthUser,
  requestId: string,
) => {
  const ownerId = new Types.ObjectId(user.userId);

  const request = await VisitRequest.findById(requestId);

  if (!request) {
    throw new AppError(404, "Visit request not found");
  }

  const listing = await Listing.findOne({
    _id: request.listing,
    owner: ownerId,
  }).select("_id");

  if (!listing) {
    throw new AppError(
      403,
      "You are not authorized to complete this request",
    );
  }

  const updatedRequest = await VisitRequest.findOneAndUpdate(
    {
      _id: request._id,
      status: "ACCEPTED",
    },
    {
      $set: {
        status: "COMPLETED",
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedRequest) {
    throw new AppError(
      409,
      "Only accepted visit requests can be completed",
    );
  }

  return updatedRequest;
};

export const VisitRequestService = {
  createVisitRequest,
  getMyVisitRequests,
  getReceivedVisitRequests,
  acceptVisitRequest,
  rejectVisitRequest,
  cancelVisitRequest,
  completeVisitRequest,
};