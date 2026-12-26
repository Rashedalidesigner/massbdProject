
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
import { AuthRouter } from "./modules/auth/auth.route.js";
import { ListingRoute } from "./modules/listing/listing.route.js";
import { WishlistRoute } from "./modules/wishlist/wishlist.route.js";
import { visitRequest } from "./modules/visit-request/visit-request.route.js";
import { savedArea } from "./modules/saved-area/saved-area.route.js";
import { NotificationRoute } from "./modules/notification/notification.route.js";
import { ConversationRoute } from "./modules/conversation/conversation.route.js";
import { MessageRoute } from "./modules/message/message.route.js";
import { RoommateRoute } from "./modules/roommate/roommate.route.js";
import { BookingRoute } from "./modules/booking/booking.route.js";
import { ReportRoute } from "./modules/report/report.route.js";
import { AnalyticsRoute } from "./modules/analytics/analytics.route.js";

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

app.use("/api/auth",AuthRouter)
app.use("/api/listing",ListingRoute)
app.use("/api/wishlist",WishlistRoute)
app.use("/api/visit-requests",visitRequest)
app.use("/api/saved-area",savedArea)
app.use("/api/notifications",NotificationRoute)
app.use("/api/conversations", ConversationRoute);
app.use("/api/messages",MessageRoute)
app.use("/api/roommate",RoommateRoute)
app.use("/api/bookings",BookingRoute)
app.use("/api/reports", ReportRoute);
app.use("/api/analytics",AnalyticsRoute)
// 404 handler (must be after all routes)
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(globalErrorHandler);

export default app;
