import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { UserService } from "./user.service.js";
import type { IUpdateUserProfile } from "./user.interface.js";

import AppError from "../../utils/AppError.js";

const updateMyProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.user?.userId) {
      throw new AppError(401, "Unauthorized");
    }

    const payload = res.locals.validated
      .body as IUpdateUserProfile;

    const result = await UserService.updateMyProfile(
      req.user.userId,
      payload,
      req.file,
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const UserController = {
  updateMyProfile,
};