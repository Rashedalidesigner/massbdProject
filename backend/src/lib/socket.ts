import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";

import { socketAuth } from "../middlewares/socket-auth.middleware.js";

import type {
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData,
} from "../types/types.js";
import { env } from "../config/env.js";

type AppSocketServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

let io: AppSocketServer | null = null;

// Initialize Socket.IO
export const initializeSocket = (
  httpServer: HttpServer,
): AppSocketServer => {
  io = new Server<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
  >(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
      methods: ["GET", "POST"],
    },

    transports: ["websocket", "polling"],

    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Authentication middleware
  io.use(socketAuth);

  // Connection handler
  io.on("connection", (socket) => {
    const user = socket.data.user;

    if (!user?.userId) {
      socket.disconnect();
      return;
    }

    // Join private user room
    const userRoom = `user:${user.userId}`;

    socket.join(userRoom);

    console.log(
      `Socket connected: ${user.userId}`,
    );

    console.log(
      `Joined room: ${userRoom}`,
    );

    // Optional client event
    socket.on("notification:join", () => {
      socket.join(userRoom);
    });

    // Disconnect handler
    socket.on("disconnect", (reason) => {
      console.log(
        `Socket disconnected: ${user.userId}`,
        reason,
      );
    });
  });

  console.log("Socket.IO initialized successfully");

  return io;
};

// Get Socket.IO instance
export const getIO = (): AppSocketServer => {
  if (!io) {
    throw new Error(
      "Socket.IO has not been initialized",
    );
  }

  return io;
};