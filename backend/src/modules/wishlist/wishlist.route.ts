import { Router } from "express";

import { WishlistController } from "./wishlist.controller.js";

import authMiddleware from "../../middlewares/auth.middleware.js";
import validateRequest from "../../middlewares/validate.middleware.js";

import { listingIdSchema } from "./wishlist.validation.js";

const router = Router();

router.use(authMiddleware);

// GET /api/v1/wishlist
router.get(
  "/",
  WishlistController.getMyWishlist,
);

// DELETE /api/v1/wishlist
router.delete(
  "/",
  WishlistController.clearWishlist,
);

// POST /api/v1/wishlist/:listingId
router.post(
  "/:listingId",
  validateRequest(listingIdSchema),
  WishlistController.addToWishlist,
);

// GET /api/v1/wishlist/check/:listingId
router.get(
  "/check/:listingId",
  validateRequest(listingIdSchema),
  WishlistController.checkWishlist,
);

// DELETE /api/v1/wishlist/:listingId
router.delete(
  "/:listingId",
  validateRequest(listingIdSchema),
  WishlistController.removeFromWishlist,
);

export const WishlistRoute = router;