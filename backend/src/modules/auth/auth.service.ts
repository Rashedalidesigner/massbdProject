
import bcrypt from "bcrypt";


import AppError from "../../utils/AppError.js";

import type { IAuthUser } from "./auth.interface.js";



import { env } from "../../config/env.js";
import { compareToken, createAccessToken, createRefreshToken, hashToken, verifyRefreshToken } from "../../utils/Token.js";
import { User } from "../users/user.model.js";

const createAuthUser = (
  user: {
    _id: unknown;
    name: string;
    email: string;
    role: IAuthUser["role"];
  }
) => ({
  userId: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
});

const issueTokens = async (user: {
  _id: unknown;
  email: string;
  role: IAuthUser["role"];
}) => {
  const authUser: IAuthUser = {
    userId: String(user._id),
    email: user.email,
    role: user.role,
  };

  const accessToken = createAccessToken(authUser);
  const refreshToken = createRefreshToken(authUser.userId);

  const refreshTokenHash = await hashToken(refreshToken);

  await User.updateOne(
    { _id: authUser.userId },
    { $set: { refreshTokenHash } }
  );

  return {
    accessToken,
    refreshToken,
    user: authUser,
  };
};

// Register
const register = async (payload: {
  name: string;
  email: string;
  password: string;
}) => {
  const existingUser = await User.findOne({
    email: payload.email,
  });

  if (existingUser) {
    throw new AppError(409, "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(
    payload.password,
    env.BCRYPT_SALT_ROUNDS
  );

  const user = await User.create({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
    role: "USER",
  });

  return {
    user: createAuthUser(user),
  };
};

// Login
const login = async (payload: {
  email: string;
  password: string;
}) => {
  const user = await User.findOne({
    email: payload.email,
  }).select("+password");

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new AppError(403, "Your account has been blocked");
  }

  const isPasswordMatched = await bcrypt.compare(
    payload.password,
    user.password
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  return issueTokens(user);
};

// Refresh access token
const refreshAccessToken = async (refreshToken: string) => {
  let decoded;

  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError(401, "Invalid or expired refresh token");
  }

  const user = await User.findById(decoded.userId)
    .select("+refreshTokenHash");

  if (!user || !user.isActive) {
    throw new AppError(401, "Session is invalid. Please login again");
  }

  const refreshTokenHash = (user as typeof user & {
    refreshTokenHash?: string | null;
  }).refreshTokenHash;

  if (!refreshTokenHash) {
    throw new AppError(401, "Session is invalid. Please login again");
  }

  const isTokenMatched = await compareToken(
    refreshToken,
    refreshTokenHash
  );

  if (!isTokenMatched) {
    throw new AppError(401, "Refresh token has been revoked");
  }

  // Rotate both tokens on every refresh
  return issueTokens(user);
};

// Logout
const logout = async (refreshToken?: string) => {
  if (!refreshToken) {
    return;
  }

  try {
    const decoded = verifyRefreshToken(refreshToken);

    await User.updateOne(
      { _id: decoded.userId },
      { $set: { refreshTokenHash: null } }
    );
  } catch {
    // Invalid or expired refresh token:
    // there is no valid session to revoke.
  }
};

// Get current user
const getMe = async (authUser: IAuthUser) => {
  const user = await User.findById(authUser.userId).select(
    "name email role isActive createdAt"
  );

  if (!user || !user.isActive) {
    throw new AppError(404, "User not found");
  }

  return createAuthUser(user);
};

// Change password
const changePassword = async (
  authUser: IAuthUser,
  currentPassword: string,
  newPassword: string
) => {
  const user = await User.findById(authUser.userId)
    .select("+password +refreshTokenHash");

  if (!user || !user.isActive) {
    throw new AppError(404, "User not found");
  }

  const isMatched = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!isMatched) {
    throw new AppError(400, "Current password is incorrect");
  }

  if (currentPassword === newPassword) {
    throw new AppError(
      400,
      "New password must be different from current password"
    );
  }

  user.password = await bcrypt.hash(
    newPassword,
    env.BCRYPT_SALT_ROUNDS
  );

  // Revoke existing refresh session
  (user as typeof user & { refreshTokenHash?: string | null }).refreshTokenHash =
    null;

  await user.save();

  return { message: "Password changed successfully. Please login again." };
};

export const AuthService = {
  register,
  login,
  refreshAccessToken,
  logout,
  getMe,
  changePassword,
};
