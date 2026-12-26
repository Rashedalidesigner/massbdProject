
export type UserRole = "USER" | "ADMIN" | "SUPER_ADMIN";

export interface IAuthUser {
  userId: string;
  email: string;
  role: UserRole;
}

export interface IAccessTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface IRefreshTokenPayload {
  userId: string;
  iat?: number;
  exp?: number;
}

export interface IRegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface ILoginInput {
  email: string;
  password: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: IAuthUser;
    }
  }
}

export {};
