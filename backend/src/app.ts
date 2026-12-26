
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import compression from "compression";
import { env } from "./config/env.js";
import notFoundHandler from "./middlewares/not-found.middleware.js";
import catchAsync from "./utils/CatchAsync.js";
import AppError from "./utils/AppError.js";
import globalErrorHandler from "./middlewares/goable-error.middleware.js";

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

// Body parser
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// Response compression
app.use(compression());

// API root
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to MessMate BD API",
    version: "1.0.0",
  });
});

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "MessMate BD API is healthy",
    timestamp: new Date().toISOString(),
  });
});

// Test error handling
app.get(
  "/test-error",
  catchAsync(async (_req, _res) => {
    throw new AppError(400, "This is a test error");
  })
);


// 404 handler (must be after all routes)
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(globalErrorHandler);

export default app;
