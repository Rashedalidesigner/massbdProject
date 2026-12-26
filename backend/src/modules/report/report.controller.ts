
import type { Request, Response } from "express";

import { ReportService } from "./report.service.js";
import type { IAuthUser } from "../auth/auth.interface.js";

const getUser = (req: Request): IAuthUser => {
  if (!req.user) {
    throw new Error("Authentication required");
  }

  return req.user as IAuthUser;
};

// ============================================
// Create Report
// ============================================

const createReport = async (req: Request, res: Response) => {
  const user = getUser(req);

  const report = await ReportService.createReport(
    user,
    res.locals.validated.body,
  );

  res.status(201).json({
    success: true,
    message: "Report submitted successfully",
    data: report,
  });
};

// ============================================
// Get My Reports
// ============================================

const getMyReports = async (req: Request, res: Response) => {
  const result = await ReportService.getMyReports(
    getUser(req),
    res.locals.validated.query,
  );

  res.status(200).json({
    success: true,
    message: "My reports retrieved successfully",
    data: result,
  });
};

// ============================================
// Admin: Get All Reports
// ============================================

const getAllReports = async (_req: Request, res: Response) => {
  const result = await ReportService.getAllReports(
    res.locals.validated.query,
  );

  res.status(200).json({
    success: true,
    message: "Reports retrieved successfully",
    data: result,
  });
};

// ============================================
// Get Single Report
// ============================================

const getReportById = async (req: Request, res: Response) => {
  const report = await ReportService.getReportById(
    getUser(req),
    res.locals.validated.params.reportId,
  );

  res.status(200).json({
    success: true,
    message: "Report retrieved successfully",
    data: report,
  });
};

// ============================================
// Admin: Update Report Status
// ============================================

const updateReportStatus = async (req: Request, res: Response) => {
  const report = await ReportService.updateReportStatus(
    getUser(req),
    res.locals.validated.params.reportId,
    res.locals.validated.body,
  );

  res.status(200).json({
    success: true,
    message: "Report status updated successfully",
    data: report,
  });
};

// ============================================
// Export
// ============================================

export const ReportController = {
  createReport,
  getMyReports,
  getAllReports,
  getReportById,
  updateReportStatus,
};
