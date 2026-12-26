import { Router } from "express";

import { VisitRequestController } from "./visit-request.controller.js";

import authMiddleware from "../../middlewares/auth.middleware.js";
import validateRequest from "../../middlewares/validate.middleware.js";

import {
  createVisitRequestSchema,
  visitRequestIdSchema,
  rejectVisitRequestSchema,
  completeVisitRequestSchema,
} from "./visit-request.validation.js";

const router = Router();

router.use(authMiddleware);

// Seeker: Create visit request.
router.post(
  "/",
  validateRequest(createVisitRequestSchema),
  VisitRequestController.createVisitRequest,
);

// Seeker: Get own requests.
router.get(
  "/my-requests",
  VisitRequestController.getMyVisitRequests,
);

// Owner: Get requests received for own listings.
router.get(
  "/received",
  VisitRequestController.getReceivedVisitRequests,
);

// Owner: Accept request.
router.patch(
  "/:requestId/accept",
  validateRequest(rejectVisitRequestSchema),
  VisitRequestController.acceptVisitRequest,
);

// Owner: Reject request.
router.patch(
  "/:requestId/reject",
  validateRequest(rejectVisitRequestSchema),
  VisitRequestController.rejectVisitRequest,
);

// Seeker: Cancel request.
router.patch(
  "/:requestId/cancel",
  validateRequest(visitRequestIdSchema),
  VisitRequestController.cancelVisitRequest,
);

// Owner: Mark accepted visit as completed.
router.patch(
  "/:requestId/complete",
  validateRequest(completeVisitRequestSchema),
  VisitRequestController.completeVisitRequest,
);

export const visitRequest = router;