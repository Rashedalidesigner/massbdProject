import app from "./app.js";
import { env } from "./config/env.js";
import connectDatabase from "./lib/database.js";
import http from "node:http";

const startServer = async (): Promise<void> => {
  try {
    // Connect MongoDB first
    await connectDatabase();

    // Start Express server
    const server = http.createServer(app);

    server.listen(env.PORT, () => {
      console.log(`MessMate BD server running at http://localhost:${env.PORT}`);
      console.log(`API URL: http://localhost:${env.PORT}/`);
    });

    // Graceful shutdown
    const shutdown = (signal: string): void => {
      console.log(`${signal} received. Shutting down server...`);

      server.close(async () => {
        try {
          const mongoose = await import("mongoose");
          await mongoose.default.disconnect();

          console.log("MongoDB disconnected");
          process.exit(0);
        } catch (error) {
          console.error("Shutdown error:", error);
          process.exit(1);
        }
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
