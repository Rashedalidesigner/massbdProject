import { Router, type RequestHandler } from "express";
import multer from "multer";

import { UserController } from "./user.controller.js";
import { updateUserProfileSchema } from "./user.validation.js";

import authMiddleware from "../../middlewares/auth.middleware.js";
import validateRequest from "../../middlewares/validate.middleware.js";
import AppError from "../../utils/AppError.js";

const router = Router();

// ============================================
// MULTER CONFIGURATION
// ============================================

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (_req, file, callback) => {
    const allowedMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      return callback(
        new AppError(
          400,
          "Only JPG, PNG and WEBP images are allowed",
        ),
      );
    }

    callback(null, true);
  },
});

// ============================================
// PARSE MULTIPART JSON FIELDS
// ============================================

const parseProfileBody: RequestHandler = (
  req,
  _res,
  next,
) => {
  try {
    const jsonFields = [
      "preferredAreas",
      "budget",
      "preferences",
    ];

    for (const field of jsonFields) {
      const value = req.body[field];

      if (typeof value === "string") {
        req.body[field] = JSON.parse(value);
      }
    }

    next();
  } catch {
    next(
      new AppError(
        400,
        "Invalid JSON format in profile fields",
      ),
    );
  }
};

// ============================================
// ROUTES
// ============================================

router.use(authMiddleware);

router.patch(
  "/me",
  upload.single("profileImage"),
  parseProfileBody,
  validateRequest(updateUserProfileSchema),
  UserController.updateMyProfile,
);

export default router;