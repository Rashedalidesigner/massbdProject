
import type { Request, Response } from "express";

import { AuthService } from "./auth.service.js";
import catchAsync from "../../utils/CatchAsync.js";
import { env } from "../../config/env.js";

const isProduction = env.NODE_ENV === "production";

const accessCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: (isProduction ? "none" : "lax") as "none" | "lax",
  maxAge: 15 * 60 * 1000,
  path: "/",
};

const refreshCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: (isProduction ? "none" : "lax") as "none" | "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/v1/auth",
};

const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string
) => {
  res.cookie("accessToken", accessToken, accessCookieOptions);
  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
};

const clearAuthCookies = (res: Response) => {
  res.clearCookie("accessToken", {
    ...accessCookieOptions,
    maxAge: undefined,
  });

  res.clearCookie("refreshToken", {
    ...refreshCookieOptions,
    maxAge: undefined,
  });
};

// Register
const register = catchAsync(async (req: Request, res: Response) => {
  const result = await AuthService.register(req.body);

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: result,
  });
});

// Login
const login = catchAsync(async (req: Request, res: Response) => {
  const result = await AuthService.login(req.body);

  setAuthCookies(
    res,
    result.accessToken,
    result.refreshToken
  );

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
});

// Refresh token
const refreshToken = catchAsync(
  async (req: Request, res: Response) => {
    const token = req.cookies?.refreshToken;

    if (!token) {
      clearAuthCookies(res);

      res.status(401).json({
        success: false,
        message: "Refresh token is required",
      });

      return;
    }

    const result = await AuthService.refreshAccessToken(token);

    setAuthCookies(
      res,
      result.accessToken,
      result.refreshToken
    );

    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
  }
);

// Logout
const logout = catchAsync(async (req: Request, res: Response) => {
  await AuthService.logout(req.cookies?.refreshToken);

  clearAuthCookies(res);

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
});

// Get current user
const getMe = catchAsync(async (req: Request, res: Response) => {
  const result = await AuthService.getMe(req.user!);

  res.status(200).json({
    success: true,
    message: "Current user retrieved successfully",
    data: result,
  });
});

// Change password
const changePassword = catchAsync(
  async (req: Request, res: Response) => {
    const { currentPassword, newPassword } = req.body;

    const result = await AuthService.changePassword(
      req.user!,
      currentPassword,
      newPassword
    );

    clearAuthCookies(res);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  }
);

export const AuthController = {
  register,
  login,
  refreshToken,
  logout,
  getMe,
  changePassword,
};
