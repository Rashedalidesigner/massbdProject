
import type { RequestHandler } from "express";
import AppError from "../utils/AppError.js";
import { UserRole } from "../types/types.js";



const authorizeRoles = (
  ...allowedRoles: UserRole[]
): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new AppError(401, "Authentication required")
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          403,
          "You do not have permission to access this resource"
        )
      );
    }

    next();
  };
};

export default authorizeRoles;
