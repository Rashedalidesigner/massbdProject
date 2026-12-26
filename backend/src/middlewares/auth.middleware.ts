
import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import AppError from "../utils/AppError.js";
import { IAccessTokenPayload, IAuthUser } from "../modules/auth/auth.interface.js";

const authMiddleware: RequestHandler = (req, _res, next) => {
  try {
    const authorization = req.headers.authorization;

    const bearerToken =
      authorization?.startsWith("Bearer ")
        ? authorization.slice(7)
        : undefined;

    const token =
      bearerToken || req.cookies?.accessToken;

    if (!token) {
      throw new AppError(401, "Authentication required");
    }

    const decoded = jwt.verify(
      token,
      env.jwt_access_secret
    ) as IAccessTokenPayload;

    if (
      !decoded.userId ||
      !decoded.email ||
      !decoded.role
    ) {
      throw new AppError(401, "Invalid access token");
    }

    const user: IAuthUser = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    req.user = user;

    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    if (
      error instanceof jwt.TokenExpiredError
    ) {
      return next(
        new AppError(401, "Access token expired")
      );
    }

    if (error instanceof jwt.JsonWebTokenError) {
      return next(
        new AppError(401, "Invalid access token")
      );
    }

    next(error);
  }
};

export default authMiddleware;
