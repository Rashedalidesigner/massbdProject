import { Router } from "express";

import authMiddleware from "../../middlewares/auth.middleware.js";
import validateRequest from "../../middlewares/validate.middleware.js";

import { SavedAreaController } from "./saved-area.controller.js";

import {
  createSavedAreaSchema,
  updateSavedAreaSchema,
  savedAreaIdSchema,
} from "./saved-area.validation.js";

const router = Router();

// All saved-area endpoints require authentication
router.use(authMiddleware);

// Create saved area
router.post(
  "/",
  validateRequest(createSavedAreaSchema),
  SavedAreaController.createSavedArea,
);

// Get logged-in user's saved areas
router.get(
  "/",
  SavedAreaController.getMySavedAreas,
);

// Update saved area
router.patch(
  "/:savedAreaId",
  validateRequest(updateSavedAreaSchema),
  SavedAreaController.updateSavedArea,
);

// Delete saved area
router.delete(
  "/:savedAreaId",
  validateRequest(savedAreaIdSchema),
  SavedAreaController.deleteSavedArea,
);

export const savedArea = router;