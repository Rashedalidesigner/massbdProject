
import { Router } from "express";

import { AuthController } from "./auth.controller.js";
import { AuthValidation } from "./auth.validation.js";

import validateRequest from "../../middlewares/validate.middleware.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import catchAsync from "../../utils/CatchAsync.js";

const router = Router();

// Public routes
router.post(
  "/register",
  validateRequest(AuthValidation.registerSchema),
  catchAsync(AuthController.register)
);

router.post(
  "/login",
  validateRequest(AuthValidation.loginSchema),
  catchAsync(AuthController.login)
);

router.post(
  "/refresh",
  catchAsync(AuthController.refreshToken)
);

// Protected routes
router.post(
  "/logout",
  catchAsync(AuthController.logout)
);

router.get(
  "/me",
  authMiddleware,
  catchAsync(AuthController.getMe)
);

export default router;
