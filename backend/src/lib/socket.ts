
import jwt from "jsonwebtoken";
import type { Socket } from "socket.io";

import { env } from "../config/env.js";
import { ClientToServerEvents, InterServerEvents, ServerToClientEvents, SocketData } from "../types/types.js";
import { IAccessTokenPayload, IAuthUser } from "../modules/auth/auth.interface.js";


type AppSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

export const socketAuth = (
  socket: AppSocket,
  next: (error?: Error) => void
) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token || typeof token !== "string") {
      return next(new Error("Authentication token is required"));
    }

    const decoded = jwt.verify(
      token,
      env.jwt_access_secret
    ) as IAccessTokenPayload;

    const user: IAuthUser = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    };

    if (!user.userId || !user.email || !user.role) {
      return next(new Error("Invalid authentication token"));
    }

    socket.data.user = user;

    next();
  } catch {
    next(new Error("Invalid or expired authentication token"));
  }
};
