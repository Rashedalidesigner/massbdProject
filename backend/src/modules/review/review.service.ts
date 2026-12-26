
import { Types } from "mongoose";

import { Review } from "./review.model.js";
import { Listing } from "../listing/listing.model.js";

import AppError from "../../utils/AppError.js";

import type { IAuthUser } from "../auth/auth.interface.js";
import type {
  ICreateReview,
  IUpdateReview,
  IReviewQuery,
} from "./review.interface.js";
import { VisitRequest } from "../visit-request/visitRequest.model.js";

// ============================================
// HELPERS
// ============================================

const validateObjectId = (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid MongoDB ID");
  }
};

const getPagination = (query: IReviewQuery) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number(query.limit) || 10),
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

const getSort = (
  sortBy: IReviewQuery["sortBy"],
): Record<string, 1 | -1> => {
  switch (sortBy) {
    case "oldest":
      return { createdAt: 1 as const };

    case "highest_rating":
      return { rating: -1 as const, createdAt: -1 as const };

    case "lowest_rating":
      return { rating: 1 as const, createdAt: -1 as const };

    default:
      return { createdAt: -1 as const };
  }
};

const buildReviewFilter = (
  query: IReviewQuery,
  extraFilter: Record<string, unknown> = {},
) => {
  const filter: Record<string, unknown> = {
    isHidden: { $ne: true },
    ...extraFilter,
  };

  if (query.rating !== undefined) {
    filter.rating = query.rating;
  }

  if (query.isVerifiedVisit !== undefined) {
    filter.isVerifiedVisit = query.isVerifiedVisit;
  }

  if (query.search) {
    const escaped = query.search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&",
    );

    filter.comment = {
      $regex: escaped,
      $options: "i",
    };
  }

  if (query.startDate || query.endDate) {
    const createdAt: Record<string, Date> = {};

    if (query.startDate) {
      createdAt.$gte = new Date(query.startDate);
    }

    if (query.endDate) {
      createdAt.$lte = new Date(query.endDate);
    }

    filter.createdAt = createdAt;
  }

  return filter;
};

const createPaginationMeta = (
  page: number,
  limit: number,
  total: number,
) => {
  const totalPages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1 && totalPages > 0,
  };
};

// ============================================
// CREATE REVIEW
// ============================================

const createReview = async (
  user: IAuthUser,
  payload: ICreateReview,
) => {
  const { listingId, rating, comment } = payload;

  validateObjectId(listingId);

  const listing = await Listing.findById(listingId)
    .select("owner");

  if (!listing) {
    throw new AppError(404, "Listing not found");
  }

  if (listing.owner.toString() === user.userId) {
    throw new AppError(403, "You cannot review your own listing");
  }

  const existingReview = await Review.findOne({
    reviewer: user.userId,
    listing: listingId,
  });

  if (existingReview) {
    throw new AppError(409, "You have already reviewed this listing");
  }

  const completedVisit = await VisitRequest.exists({
    seeker: user.userId,
    listing: listingId,
    status: "COMPLETED",
  });

  const review = await Review.create({
    reviewer: user.userId,
    owner: listing.owner,
    listing: listingId,
    rating,
    comment: comment.trim(),
    isVerifiedVisit: Boolean(completedVisit),
  });

  return review;
};

// ============================================
// GET LISTING REVIEWS
// ============================================

const getListingReviews = async (
  listingId: string,
  query: IReviewQuery,
) => {
  validateObjectId(listingId);

  const listingExists = await Listing.exists({
    _id: listingId,
  });

  if (!listingExists) {
    throw new AppError(404, "Listing not found");
  }

  const { page, limit, skip } = getPagination(query);

  const filter = buildReviewFilter(query, {
    listing: new Types.ObjectId(listingId),
  });

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("reviewer", "name profileImage")
      .sort(getSort(query.sortBy))
      .skip(skip)
      .limit(limit)
      .lean(),

    Review.countDocuments(filter),
  ]);

  return {
    data: reviews,
    meta: createPaginationMeta(page, limit, total),
  };
};

// ============================================
// GET MY REVIEWS
// ============================================

const getMyReviews = async (
  user: IAuthUser,
  query: IReviewQuery,
) => {
  const { page, limit, skip } = getPagination(query);

  const filter = buildReviewFilter(query, {
    reviewer: new Types.ObjectId(user.userId),
  });

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("listing", "title images rent location")
      .populate("owner", "name profileImage")
      .sort(getSort(query.sortBy))
      .skip(skip)
      .limit(limit)
      .lean(),

    Review.countDocuments(filter),
  ]);

  return {
    data: reviews,
    meta: createPaginationMeta(page, limit, total),
  };
};

// ============================================
// GET RECEIVED REVIEWS
// ============================================

const getReceivedReviews = async (
  user: IAuthUser,
  query: IReviewQuery,
) => {
  const { page, limit, skip } = getPagination(query);

  const filter = buildReviewFilter(query, {
    owner: new Types.ObjectId(user.userId),
  });

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("reviewer", "name profileImage")
      .populate("listing", "title images rent")
      .sort(getSort(query.sortBy))
      .skip(skip)
      .limit(limit)
      .lean(),

    Review.countDocuments(filter),
  ]);

  return {
    data: reviews,
    meta: createPaginationMeta(page, limit, total),
  };
};

// ============================================
// UPDATE REVIEW
// ============================================

const updateReview = async (
  user: IAuthUser,
  reviewId: string,
  payload: IUpdateReview,
) => {
  validateObjectId(reviewId);

  const review = await Review.findOne({
    _id: reviewId,
    reviewer: user.userId,
  });

  if (!review) {
    throw new AppError(404, "Review not found or unauthorized");
  }

  if (review.isHidden) {
    throw new AppError(403, "You cannot update a hidden review");
  }

  if (payload.rating !== undefined) {
    review.rating = payload.rating;
  }

  if (payload.comment !== undefined) {
    review.comment = payload.comment.trim();
  }

  await review.save();

  return review;
};

// ============================================
// DELETE REVIEW
// ============================================

const deleteReview = async (
  user: IAuthUser,
  reviewId: string,
) => {
  validateObjectId(reviewId);

  const review = await Review.findOne({
    _id: reviewId,
    reviewer: user.userId,
  });

  if (!review) {
    throw new AppError(404, "Review not found or unauthorized");
  }

  await review.deleteOne();

  return {
    message: "Review deleted successfully",
  };
};

// ============================================
// LISTING REVIEW STATS
// ============================================

const getListingReviewStats = async (
  listingId: string,
) => {
  validateObjectId(listingId);

  const listingExists = await Listing.exists({
    _id: listingId,
  });

  if (!listingExists) {
    throw new AppError(404, "Listing not found");
  }

  const [stats] = await Review.aggregate([
    {
      $match: {
        listing: new Types.ObjectId(listingId),
        isHidden: { $ne: true },
      },
    },
    {
      $group: {
        _id: null,
        totalReviews: { $sum: 1 },
        averageRating: { $avg: "$rating" },
        verifiedReviews: {
          $sum: {
            $cond: ["$isVerifiedVisit", 1, 0],
          },
        },
      },
    },
  ]);

  const distribution = await Review.aggregate([
    {
      $match: {
        listing: new Types.ObjectId(listingId),
        isHidden: { $ne: true },
      },
    },
    {
      $group: {
        _id: "$rating",
        count: { $sum: 1 },
      },
    },
  ]);

  const totalReviews = stats?.totalReviews ?? 0;

  return {
    totalReviews,
    averageRating: Number(
      (stats?.averageRating ?? 0).toFixed(1),
    ),
    verifiedReviews: stats?.verifiedReviews ?? 0,
    ratingDistribution: [5, 4, 3, 2, 1].map((rating) => {
      const count =
        distribution.find((item) => item._id === rating)?.count ?? 0;

      return {
        rating,
        count,
        percentage: totalReviews
          ? Number(((count / totalReviews) * 100).toFixed(1))
          : 0,
      };
    }),
  };
};

// ============================================
// OWNER REVIEW STATS
// ============================================

const getMyReviewStats = async (
  user: IAuthUser,
) => {
  const [stats] = await Review.aggregate([
    {
      $match: {
        owner: new Types.ObjectId(user.userId),
        isHidden: { $ne: true },
      },
    },
    {
      $group: {
        _id: null,
        totalReviews: { $sum: 1 },
        averageRating: { $avg: "$rating" },
        verifiedReviews: {
          $sum: {
            $cond: ["$isVerifiedVisit", 1, 0],
          },
        },
      },
    },
  ]);

  return {
    totalReviews: stats?.totalReviews ?? 0,
    averageRating: Number(
      (stats?.averageRating ?? 0).toFixed(1),
    ),
    verifiedReviews: stats?.verifiedReviews ?? 0,
  };
};

// ============================================
// EXPORT
// ============================================

export const ReviewService = {
  createReview,
  getListingReviews,
  getMyReviews,
  getReceivedReviews,
  updateReview,
  deleteReview,
  getListingReviewStats,
  getMyReviewStats,
};
