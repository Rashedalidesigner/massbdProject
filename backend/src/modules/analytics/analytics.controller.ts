
import type { Request, Response } from "express";

import { AnalyticsService } from "./analytics.service.js";

// ============================================
// Dashboard
// ============================================

const getDashboard = async (_req: Request, res: Response) => {
  const result = await AnalyticsService.getDashboard(
    res.locals.validated.query,
  );

  res.status(200).json({
    success: true,
    message: "Dashboard statistics retrieved successfully",
    data: result,
  });
};

// ============================================
// Overview Statistics
// ============================================

const getOverviewStats = async (_req: Request, res: Response) => {
  const result = await AnalyticsService.getOverviewStats(
    res.locals.validated.query,
  );

  res.status(200).json({
    success: true,
    message: "Overview statistics retrieved successfully",
    data: result,
  });
};

// ============================================
// Monthly Statistics
// ============================================

const getMonthlyStats = async (_req: Request, res: Response) => {
  const result = await AnalyticsService.getMonthlyStats(
    res.locals.validated.query,
  );

  res.status(200).json({
    success: true,
    message: "Monthly statistics retrieved successfully",
    data: result,
  });
};

// ============================================
// Recent Users
// ============================================

const getRecentUsers = async (_req: Request, res: Response) => {
  const result = await AnalyticsService.getRecentUsers();

  res.status(200).json({
    success: true,
    message: "Recent users retrieved successfully",
    data: result,
  });
};

// ============================================
// Recent Listings
// ============================================

const getRecentListings = async (_req: Request, res: Response) => {
  const result = await AnalyticsService.getRecentListings();

  res.status(200).json({
    success: true,
    message: "Recent listings retrieved successfully",
    data: result,
  });
};

// ============================================
// Recent Bookings
// ============================================

const getRecentBookings = async (_req: Request, res: Response) => {
  const result = await AnalyticsService.getRecentBookings();

  res.status(200).json({
    success: true,
    message: "Recent bookings retrieved successfully",
    data: result,
  });
};

// ============================================
// Export
// ============================================

export const AnalyticsController = {
  getDashboard,
  getOverviewStats,
  getMonthlyStats,
  getRecentUsers,
  getRecentListings,
  getRecentBookings,
};
