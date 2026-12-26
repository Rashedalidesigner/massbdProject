
import { Router } from "express";

import { ListingController } from "./listing.controller.js";

import {
  createListingSchema,
  updateListingSchema,
  listingQuerySchema,
  availabilitySchema,
} from "./listing.validation.js";

import validateRequest from "../../middlewares/validate.middleware.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import roleMiddleware from "../../middlewares/role.middleware.js";
import { listingIdSchema } from "../wishlist/wishlist.validation.js";

const router = Router();

// ============================================
// Public Routes
// ============================================

// GET /api/v1/listings
router.get(
  "/",
  validateRequest(listingQuerySchema),
  ListingController.getAllListings,
);

// GET /api/v1/listings/:id
router.get(
  "/:id",
  validateRequest(listingIdSchema),
  ListingController.getSingleListing,
);

// ============================================
// Authenticated Routes
// ============================================

// GET /api/v1/listings/my-listings
router.get(
  "/my-listings",
  authMiddleware,
  roleMiddleware("USER", "ADMIN", "SUPER_ADMIN"),
  ListingController.getMyListings,
);

// POST /api/v1/listings
router.post(
  "/",
  authMiddleware,
  roleMiddleware("USER", "ADMIN", "SUPER_ADMIN"),
  validateRequest(createListingSchema),
  ListingController.createListing,
);

// PATCH /api/v1/listings/:id
router.patch(
  "/:id",
  authMiddleware,
  roleMiddleware("USER", "ADMIN", "SUPER_ADMIN"),
  validateRequest(updateListingSchema),
  ListingController.updateListing,
);

// PATCH /api/v1/listings/:id/availability
router.patch(
  "/:id/availability",
  authMiddleware,
  roleMiddleware("USER", "ADMIN", "SUPER_ADMIN"),
  validateRequest(availabilitySchema),
  ListingController.updateAvailability,
);

// DELETE /api/v1/listings/:id
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("USER", "ADMIN", "SUPER_ADMIN"),
  validateRequest(listingIdSchema),
  ListingController.deleteListing,
);

// ============================================
// Admin Routes
// ============================================

// PATCH /api/v1/listings/:id/approve
router.patch(
  "/:id/approve",
  authMiddleware,
  roleMiddleware("ADMIN", "SUPER_ADMIN"),
  validateRequest(listingIdSchema),
  ListingController.approveListing,
);

export const ListingRoute = router;
