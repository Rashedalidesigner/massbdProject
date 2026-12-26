
import { Router } from "express";

import { RoommateController } from "./roommate.controller.js";
import { RoommateRequestValidation } from "./roommate.validation.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import validateRequest from "../../middlewares/validate.middleware.js";


const router = Router();

router.use(authMiddleware);

// Create roommate profile
router.post(
  "/profile",
  validateRequest(RoommateRequestValidation.create),
  RoommateController.createRoommateProfile,
);

// Get my profile
router.get(
  "/profile/me",
  RoommateController.getMyRoommateProfile,
);

// Update my profile
router.patch(
  "/profile/me",
  validateRequest(RoommateRequestValidation.update),
  RoommateController.updateRoommateProfile,
);

// Delete my profile
router.delete(
  "/profile/me",
  RoommateController.deleteRoommateProfile,
);

// Toggle profile status
router.patch(
  "/profile/toggle",
  RoommateController.toggleRoommateProfile,
);

// Find roommate matches
router.get(
  "/matches",
  validateRequest(RoommateRequestValidation.matches),
  RoommateController.getRoommateMatches,
);

export const RoommateRoute = router;
