
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { ReviewService } from "./review.service.js";

import type { IAuthUser } from "../auth/auth.interface.js";
import type {
  ICreateReview,
  IUpdateReview,
  IReviewQuery,
} from "./review.interface.js";

const getUser = (req: Request): IAuthUser => {
  if (!req.user) {
    throw new Error("Authenticated user not found");
  }

  return req.user as IAuthUser;
};

const getValidated = (res: Response) => {
  return res.locals.validated as {
    body?: Record<string, unknown>;
    params?: Record<string, string>;
    query?: IReviewQuery;
  };
};

const handleController = (
  callback: (
    req: Request,
    res: Response,
  ) => Promise<unknown>,
  message: string,
  statusCode = 200,
) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const data = await callback(req, res);

      res.status(statusCode).json({
        success: true,
        message,
        data,
      });
    } catch (error) {
      next(error);
    }
  };
};

// CREATE
const createReview = handleController(
  async (req, res) => {
    const { body } = getValidated(res);

    return ReviewService.createReview(
      getUser(req),
      body as unknown as ICreateReview,
    );
  },
  "Review created successfully",
  201,
);

// LISTING REVIEWS
const getListingReviews = handleController(
  async (_req, res) => {
    const { params, query } = getValidated(res);

    return ReviewService.getListingReviews(
      params!.listingId!,
      query!,
    );
  },
  "Listing reviews retrieved successfully",
);

// MY REVIEWS
const getMyReviews = handleController(
  async (req, res) => {
    const { query } = getValidated(res);

    return ReviewService.getMyReviews(
      getUser(req),
      query!,
    );
  },
  "Your reviews retrieved successfully",
);

// RECEIVED REVIEWS
const getReceivedReviews = handleController(
  async (req, res) => {
    const { query } = getValidated(res);

    return ReviewService.getReceivedReviews(
      getUser(req),
      query!,
    );
  },
  "Received reviews retrieved successfully",
);

// UPDATE
const updateReview = handleController(
  async (req, res) => {
    const { body, params } = getValidated(res);

    return ReviewService.updateReview(
      getUser(req),
      params!.id!,
      body as unknown as IUpdateReview,
    );
  },
  "Review updated successfully",
);

// DELETE
const deleteReview = handleController(
  async (req, res) => {
    const { params } = getValidated(res);

    return ReviewService.deleteReview(
      getUser(req),
      params!.id!,
    );
  },
  "Review deleted successfully",
);

// LISTING STATS
const getListingReviewStats = handleController(
  async (_req, res) => {
    const { params } = getValidated(res);

    return ReviewService.getListingReviewStats(
      params!.listingId!,
    );
  },
  "Listing review statistics retrieved successfully",
);

// OWNER STATS
const getMyReviewStats = handleController(
  async (req) => {
    return ReviewService.getMyReviewStats(getUser(req));
  },
  "Your review statistics retrieved successfully",
);

export const ReviewController = {
  createReview,
  getListingReviews,
  getMyReviews,
  getReceivedReviews,
  updateReview,
  deleteReview,
  getListingReviewStats,
  getMyReviewStats,
};
