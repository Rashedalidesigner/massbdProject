
import app from "./app.js";
import { env } from "./config/env.js";
import connectDatabase from "./lib/database.js";
import http from "node:http";
import mongoose from "mongoose";
import { initializeSocket } from "./lib/socket.js";

const startServer = async (): Promise<void> => {
  try {
    // 1. Connect MongoDB first
    await connectDatabase();
    // 2. Create HTTP server
    const server = http.createServer(app);
    // 3. Initialize Socket.IO
    const io = initializeSocket(server);
    // 4. Start server
    server.listen(env.PORT, () => {
      console.log(
        `MessMate BD server running at http://localhost:${env.PORT}`,
      );

      console.log(
        `API URL: http://localhost:${env.PORT}/`,
      );

      console.log("Socket.IO initialized successfully");
    });

    // Prevent multiple shutdown calls
    let isShuttingDown = false;

    // 5. Graceful shutdown
    const shutdown = (signal: string): void => {
      if (isShuttingDown) return;

      isShuttingDown = true;

      console.log(`${signal} received. Shutting down server...`);

      // Close Socket.IO and underlying HTTP server
      io.close(async () => {
        try {
          await mongoose.disconnect();

          console.log("MongoDB disconnected");
          console.log("Server shutdown completed");

          process.exit(0);
        } catch (error) {
          console.error("Shutdown error:", error);
          process.exit(1);
        }
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.error("Forced shutdown due to timeout");
        process.exit(1);
      }, 10000).unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

void startServer();
