
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { env } from "../config/env.js";
import { IAccessTokenPayload, IAuthUser, IRefreshTokenPayload } from "../modules/auth/auth.interface.js";


const accessExpiresIn = env.JWT_ACCESS_SECRET;
const refreshExpiresIn = env.JWT_ACCESS_SECRET;

export const createAccessToken = (user: IAuthUser): string => {
  const payload: IAccessTokenPayload = {
    userId: user.userId,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: accessExpiresIn as jwt.SignOptions["expiresIn"],
  });
};

export const createRefreshToken = (userId: string): string => {
  const payload: IRefreshTokenPayload = { userId };

  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: refreshExpiresIn as jwt.SignOptions["expiresIn"],
  });
};

export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as IAccessTokenPayload;
};

export const verifyRefreshToken = (token: string) => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as IRefreshTokenPayload;
};

export const hashToken = async (token: string): Promise<string> => {
  return bcrypt.hash(token, 10);
};

export const compareToken = async (
  token: string,
  hashedToken: string
): Promise<boolean> => {
  return bcrypt.compare(token, hashedToken);
};
