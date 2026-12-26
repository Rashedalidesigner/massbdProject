
import type { Request, Response } from "express";

import { AuthService } from "./auth.service.js";
import type {
  LoginInput,
  RegisterInput,
} from "./auth.validation.js";


const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.NODE_ENV === "production" ? "none" as const : "lax" as const,
};

import { env } from "../../config/env.js";
import { IAuthUser } from "./auth.interface.js";

const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string
) => {
  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: AuthService.ACCESS_COOKIE_MAX_AGE,
    path: "/",
  });

  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: AuthService.REFRESH_COOKIE_MAX_AGE,
    path: "/api/v1/auth",
  });
};

const clearAuthCookies = (res: Response) => {
  res.clearCookie("accessToken", {
    ...cookieOptions,
    path: "/",
  });

  res.clearCookie("refreshToken", {
    ...cookieOptions,
    path: "/api/v1/auth",
  });
};

const register = async (
  req: Request,
  res: Response
) => {
  const payload = res.locals.validated.body as RegisterInput;

  const result = await AuthService.register(payload);

  setAuthCookies(
    res,
    result.accessToken,
    result.refreshToken
  );

  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: {
      user: result.user,
    },
  });
};

const login = async (
  req: Request,
  res: Response
) => {
  const payload = res.locals.validated.body as LoginInput;

  const result = await AuthService.login(payload);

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
    },
  });
};

const refreshToken = async (
  req: Request,
  res: Response
) => {
  const token = req.cookies?.refreshToken;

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
    },
  });
};

const logout = async (
  req: Request,
  res: Response
) => {
  const token = req.cookies?.refreshToken;

  await AuthService.logout(token);

  clearAuthCookies(res);

  res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

const getMe = async (
  req: Request,
  res: Response
) => {
  const user = await AuthService.getMe(
    req.user as IAuthUser
  );

  res.status(200).json({
    success: true,
    message: "User profile retrieved successfully",
    data: {
      user,
    },
  });
};

export const AuthController = {
  register,
  login,
  refreshToken,
  logout,
  getMe,
};
