import { Types } from "mongoose";

import { Report } from "./report.model.js";
import { Listing } from "../listing/listing.model.js";

import AppError from "../../utils/AppError.js";

import type { IAuthUser } from "../auth/auth.interface.js";
import type { IReportQuery } from "./report.interface.js";
import { User } from "../users/user.model.js";

// ============================================
// Create Report
// ============================================

const createReport = async (
  user: IAuthUser,
  payload: {
    targetType: "LISTING" | "USER";
    targetId: string;
    type:
      "USER" | "OTHER" | "LISTING" | "FRAUD" | "SPAM" | "INAPPROPRIATE_CONTENT";
    reason:
      | "OTHER"
      | "SPAM"
      | "INAPPROPRIATE_CONTENT"
      | "FAKE_LISTING"
      | "WRONG_INFORMATION"
      | "SCAM_OR_FRAUD"
      | "HARASSMENT"
      | "DUPLICATE_LISTING";
    description: string;
    evidence?: {
      url: string;
      publicId: string;
    }[];
  },
) => {
  const reporterId = new Types.ObjectId(user.userId);
  const targetId = new Types.ObjectId(payload.targetId);

  if (payload.targetType === "USER") {
    if (reporterId.equals(targetId)) {
      throw new AppError(400, "You cannot report yourself");
    }

    const targetUser = await User.findById(targetId).select("_id");

    if (!targetUser) {
      throw new AppError(404, "User not found");
    }
  }

  if (payload.targetType === "LISTING") {
    const listing = await Listing.findById(targetId).select("owner");

    if (!listing) {
      throw new AppError(404, "Listing not found");
    }

    if (listing.owner.equals(reporterId)) {
      throw new AppError(400, "You cannot report your own listing");
    }
  }

  const existingReport = await Report.findOne({
    reporter: reporterId,
    targetType: payload.targetType,
    targetId,
    status: { $in: ["PENDING", "UNDER_REVIEW"] },
  });

  if (existingReport) {
    throw new AppError(409, "You have already reported this item");
  }

  try {
    const report = await Report.create({
      reporter: reporterId,
      targetType: payload.targetType,
      targetId,
      type: payload.type,
      reason: payload.reason,
      description: payload.description,
      evidence: payload.evidence ?? [],
      status: "PENDING",
    });

    return report;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError(409, "You have already reported this item");
    }

    throw error;
  }
};

// ============================================
// Get My Reports
// ============================================

const getMyReports = async (user: IAuthUser, query: IReportQuery) => {
  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const skip = (page - 1) * limit;

  const filter = {
    reporter: new Types.ObjectId(user.userId),
  };

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate("targetId")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Report.countDocuments(filter),
  ]);

  return {
    reports,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// ============================================
// Admin: Get All Reports
// ============================================

const getAllReports = async (query: IReportQuery) => {
  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (query.status) {
    filter.status = query.status;
  }

  if (query.targetType) {
    filter.targetType = query.targetType;
  }

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate("reporter", "name email")
      .populate("reviewedBy", "name email")
      .populate("targetId")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Report.countDocuments(filter),
  ]);

  return {
    reports,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// ============================================
// Get Single Report
// ============================================

const getReportById = async (user: IAuthUser, reportId: string) => {
  if (!Types.ObjectId.isValid(reportId)) {
    throw new AppError(400, "Invalid report ID");
  }

  const report = await Report.findById(reportId)
    .populate("reporter", "name email")
    .populate("reviewedBy", "name email")
    .populate("targetId");

  if (!report) {
    throw new AppError(404, "Report not found");
  }

  const isOwner = report.reporter._id.toString() === user.userId;
  const isAdmin = ["ADMIN", "SUPER_ADMIN"].includes(user.role);

  if (!isOwner && !isAdmin) {
    throw new AppError(403, "You are not authorized to view this report");
  }

  return report;
};

// ============================================
// Admin: Update Report Status
// ============================================

const updateReportStatus = async (
  user: IAuthUser,
  reportId: string,
  payload: {
    status: "UNDER_REVIEW" | "RESOLVED" | "REJECTED";
    adminNote?: string;
  },
) => {
  if (!Types.ObjectId.isValid(reportId)) {
    throw new AppError(400, "Invalid report ID");
  }

  if (!["ADMIN", "SUPER_ADMIN"].includes(user.role)) {
    throw new AppError(403, "Only admins can review reports");
  }

  const report = await Report.findOne({
    _id: reportId,
    status: { $in: ["PENDING", "UNDER_REVIEW"] },
  });

  if (!report) {
    throw new AppError(404, "Pending or under-review report not found");
  }

  report.status = payload.status;
  report.reviewedBy = new Types.ObjectId(user.userId);
  report.reviewedAt = new Date();

  if (payload.adminNote !== undefined) {
    report.adminNote = payload.adminNote;
  }

  await report.save();

  return report;
};

// ============================================
// Export
// ============================================

export const ReportService = {
  createReport,
  getMyReports,
  getAllReports,
  getReportById,
  updateReportStatus,
};
