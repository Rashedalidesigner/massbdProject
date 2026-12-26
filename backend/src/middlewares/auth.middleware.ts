
import type { RequestHandler } from "express";

import AppError from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/Token.js";
import { User } from "../modules/users/user.model.js";

const authMiddleware: RequestHandler = async (
  req,
  _res,
  next
) => {
  try {
    const authorization = req.headers.authorization;

    const bearerToken =
      authorization?.startsWith("Bearer ")
        ? authorization.slice(7)
        : undefined;

    const token = bearerToken || req.cookies?.accessToken;

    if (!token) {
      throw new AppError(401, "Authentication required");
    }

    let decoded;

    try {
      decoded = verifyAccessToken(token);
    } catch {
      throw new AppError(401, "Invalid or expired access token");
    }

    const user = await User.findById(decoded.userId).select(
      "_id email role isActive"
    );

    if (!user || !user.isActive) {
      throw new AppError(401, "User account is unavailable");
    }

    if(!user || !user.isBlocked){
        throw new AppError(401,"User account is Blocked");
    }
    if(!user || !user.isDeleted){
        throw new AppError(401,"User account is Deleted");
    }

    req.user = {
      userId: String(user._id),
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export default authMiddleware;
