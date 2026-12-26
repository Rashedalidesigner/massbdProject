
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { createHash } from "node:crypto";

import AppError from "../../utils/AppError.js";
import { env } from "../../config/env.js";


import type {
  LoginInput,
  RegisterInput,
} from "./auth.validation.js";
import { IAuthUser, UserRole } from "./auth.interface.js";
import { User } from "../users/user.model.js";

const ACCESS_TOKEN_EXPIRES_IN = "15m";
const REFRESH_TOKEN_EXPIRES_IN = "7d";

const REFRESH_TOKEN_SECRET =
  process.env.JWT_REFRESH_SECRET || env.jwt_access_secret;

const ACCESS_COOKIE_MAX_AGE = 15 * 60 * 1000;
const REFRESH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const SALT_ROUNDS = 12;

const hashToken = (token: string) => {
  return createHash("sha256").update(token).digest("hex");
};

const createAccessToken = (user: IAuthUser) => {
  return jwt.sign(
    {
      userId: user.userId,
      email: user.email,
      role: user.role,
    },
    env.jwt_access_secret,
    {
      expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    }
  );
};

const createRefreshToken = (user: IAuthUser) => {
  return jwt.sign(
    {
      userId: user.userId,
      email: user.email,
      role: user.role,
    },
    env.jwt_access_secret,
    {
      expiresIn: REFRESH_TOKEN_EXPIRES_IN,
    }
  );
};

const createTokens = (user: IAuthUser) => {
  return {
    accessToken: createAccessToken(user),
    refreshToken: createRefreshToken(user),
  };
};

const getSafeUser = (user: {
  _id: unknown;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
}): IAuthUser & {
  name: string;
  phone?: string;
} => ({
  userId: String(user._id),
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
});

const register = async (payload: RegisterInput) => {
  const existingUser = await User.findOne({
    email: payload.email,
  });

  if (existingUser) {
    throw new AppError(409, "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(
    payload.password,
    SALT_ROUNDS
  );

  const user = await User.create({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
    phone: payload.phone,
    role: "USER",
  });

  const safeUser = getSafeUser(user);
  const tokens = createTokens(safeUser);

  user.set("refreshTokenHash", hashToken(tokens.refreshToken));
  await user.save();

  return {
    user: safeUser,
    ...tokens,
  };
};

const login = async (payload: LoginInput) => {
  const user = await User.findOne({
    email: payload.email,
  }).select("+password +refreshTokenHash");

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordMatched = await bcrypt.compare(
    payload.password,
    user.password
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  if (user.isBlocked) {
    throw new AppError(403, "Your account has been blocked");
  }

  const safeUser = getSafeUser(user);
  const tokens = createTokens(safeUser);

  user.set("refreshTokenHash", hashToken(tokens.refreshToken));
  await user.save();

  return {
    user: safeUser,
    ...tokens,
  };
};

const refreshAccessToken = async (refreshToken: string) => {
  if (!refreshToken) {
    throw new AppError(401, "Refresh token is required");
  }

  let decoded: jwt.JwtPayload;

  try {
    const verified = jwt.verify(
      refreshToken,
      env.jwt_access_secret
    );

    if (typeof verified === "string") {
      throw new Error("Invalid token payload");
    }

    decoded = verified;
  } catch {
    throw new AppError(401, "Invalid or expired refresh token");
  }

  const userId = decoded.userId;

  if (typeof userId !== "string") {
    throw new AppError(401, "Invalid refresh token");
  }

  const user = await User.findById(userId)
    .select("+refreshTokenHash");

  if (!user || user.isBlocked || !user.get("refreshTokenHash")) {
    throw new AppError(401, "Session is no longer valid");
  }

  const incomingHash = hashToken(refreshToken);

  if (incomingHash !== user.get("refreshTokenHash")) {
    throw new AppError(401, "Refresh token reuse detected");
  }

  const safeUser = getSafeUser(user);
  const tokens = createTokens(safeUser);

  user.set("refreshTokenHash", hashToken(tokens.refreshToken));
  await user.save();

  return {
    user: safeUser,
    ...tokens,
  };
};

const logout = async (refreshToken?: string) => {
  if (!refreshToken) {
    return { message: "Logged out successfully" };
  }

  try {
    const decoded = jwt.verify(
      refreshToken,
      env.jwt_access_secret
    );

    if (typeof decoded === "string" || !decoded.userId) {
      return { message: "Logged out successfully" };
    }

    const user = await User.findById(decoded.userId)
      .select("+refreshTokenHash");

    if (user?.get("refreshTokenHash")) {
      const incomingHash = hashToken(refreshToken);

      if (incomingHash === user.get("refreshTokenHash")) {
        user.set("refreshTokenHash", null);
        await user.save();
      }
    }
  } catch {
    // An expired or invalid token is already unusable.
  }

  return { message: "Logged out successfully" };
};

const getMe = async (authUser: IAuthUser) => {
  const user = await User.findById(authUser.userId);

  if (!user || user.isBlocked) {
    throw new AppError(401, "User account is not available");
  }

  return getSafeUser(user);
};

export const AuthService = {
  register,
  login,
  refreshAccessToken,
  logout,
  getMe,
  ACCESS_COOKIE_MAX_AGE,
  REFRESH_COOKIE_MAX_AGE,
};
