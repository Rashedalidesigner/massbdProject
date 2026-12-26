
import { Router } from "express";

import { ReviewController } from "./review.controller.js";

import {
  createReviewSchema,
  updateReviewSchema,
  reviewIdSchema,
  listingReviewQuerySchema,
  myReviewsQuerySchema,
  receivedReviewsQuerySchema,
  listingReviewStatsSchema,
} from "./review.validation.js";

import authMiddleware from "../../middlewares/auth.middleware.js";
import validateRequest from "../../middlewares/validate.middleware.js";

const router = Router();

// ============================================
// PUBLIC ROUTES
// ============================================

// Listing reviews with pagination
router.get(
  "/listing/:listingId",
  validateRequest(listingReviewQuerySchema),
  ReviewController.getListingReviews,
);

// Listing review statistics
router.get(
  "/listing/:listingId/stats",
  validateRequest(listingReviewStatsSchema),
  ReviewController.getListingReviewStats,
);

// ============================================
// AUTHENTICATED ROUTES
// ============================================

router.use(authMiddleware);

// Create review
router.post(
  "/",
  validateRequest(createReviewSchema),
  ReviewController.createReview,
);

// My reviews
router.get(
  "/my-reviews",
  validateRequest(myReviewsQuerySchema),
  ReviewController.getMyReviews,
);

// Received reviews
router.get(
  "/received",
  validateRequest(receivedReviewsQuerySchema),
  ReviewController.getReceivedReviews,
);

// My review statistics
router.get(
  "/my-stats",
  ReviewController.getMyReviewStats,
);

// Update review
router.patch(
  "/:id",
  validateRequest(updateReviewSchema),
  ReviewController.updateReview,
);

// Delete review
router.delete(
  "/:id",
  validateRequest(reviewIdSchema),
  ReviewController.deleteReview,
);

export default router;
