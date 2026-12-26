import { Types } from "mongoose";

import { Wishlist } from "./wishlist.model.js";

import AppError from "../../utils/AppError.js";

import type { IAuthUser } from "../auth/auth.interface.js";
import { Listing } from "../listing/listing.model.js";

const addToWishlist = async (
  user: IAuthUser,
  listingId: string,
) => {
  if (!Types.ObjectId.isValid(listingId)) {
    throw new AppError(400, "Invalid listing ID");
  }

  const listing = await Listing.findOne({
    _id: listingId,
    status: "AVAILABLE",
    isVerified: true,
    availableSeats: { $gt: 0 },
  }).select("_id");

  if (!listing) {
    throw new AppError(404, "Available listing not found");
  }

  const userId = new Types.ObjectId(user.userId);

  const existingWishlist = await Wishlist.findOne({
    user: userId,
    listing: listing._id,
  });

  if (existingWishlist) {
    throw new AppError(409, "Listing already in wishlist");
  }

  try {
    const wishlist = await Wishlist.create({
      user: userId,
      listing: listing._id,
    });

    return wishlist;
  } catch (error) {
    // Unique index also protects against concurrent duplicate requests.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError(409, "Listing already in wishlist");
    }

    throw error;
  }
};

const getMyWishlist = async (user: IAuthUser) => {
  const wishlist = await Wishlist.find({
    user: new Types.ObjectId(user.userId),
  })
    .populate({
      path: "listing",
      match: {
        status: "AVAILABLE",
        isVerified: true,
        availableSeats: { $gt: 0 },
      },
      select: "-location.address",
      populate: {
        path: "owner",
        select: "name",
      },
    })
    .sort({ createdAt: -1 })
    .lean();

  // Hide deleted or unavailable listings from the wishlist response.
  return wishlist.filter((item) => item.listing !== null);
};

const removeFromWishlist = async (
  user: IAuthUser,
  listingId: string,
) => {
  if (!Types.ObjectId.isValid(listingId)) {
    throw new AppError(400, "Invalid listing ID");
  }

  const result = await Wishlist.findOneAndDelete({
    user: new Types.ObjectId(user.userId),
    listing: new Types.ObjectId(listingId),
  });

  if (!result) {
    throw new AppError(404, "Wishlist item not found");
  }

  return null;
};

const checkWishlist = async (
  user: IAuthUser,
  listingId: string,
) => {
  if (!Types.ObjectId.isValid(listingId)) {
    throw new AppError(400, "Invalid listing ID");
  }

  const exists = await Wishlist.exists({
    user: new Types.ObjectId(user.userId),
    listing: new Types.ObjectId(listingId),
  });

  return {
    isWishlisted: Boolean(exists),
  };
};

const clearWishlist = async (user: IAuthUser) => {
  const result = await Wishlist.deleteMany({
    user: new Types.ObjectId(user.userId),
  });

  return {
    deletedCount: result.deletedCount,
  };
};

export const WishlistService = {
  addToWishlist,
  getMyWishlist,
  removeFromWishlist,
  checkWishlist,
  clearWishlist,
};