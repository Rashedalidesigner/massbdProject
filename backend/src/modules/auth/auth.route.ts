
import { Router } from "express";

import { AuthController } from "./auth.controller.js";

import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
} from "./auth.validation.js";

import validateRequest from "../../middlewares/validate.middleware.js";
import authMiddleware from "../../middlewares/auth.middleware.js";

const router = Router();

// Public routes
router.post(
  "/register",
  validateRequest(registerSchema),
  AuthController.register
);

router.post(
  "/login",
  validateRequest(loginSchema),
  AuthController.login
);

router.post(
  "/refresh-token",
  AuthController.refreshToken
);

router.post(
  "/logout",
  AuthController.logout
);

// Protected routes
router.get(
  "/me",
  authMiddleware,
  AuthController.getMe
);

router.patch(
  "/change-password",
  authMiddleware,
  validateRequest(changePasswordSchema),
  AuthController.changePassword
);

export const AuthRouter = router;
