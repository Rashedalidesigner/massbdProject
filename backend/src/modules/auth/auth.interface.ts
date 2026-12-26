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

declare global {
  namespace Express {
    interface Request {
      user?: IAuthUser;
    }
  }
}

export {};
