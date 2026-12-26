
import type { Types } from "mongoose";

import type {
  REPORT_REASONS,
  REPORT_STATUSES,
  REPORT_TYPES,
} from "./report.constant.js";

export type ReportType = (typeof REPORT_TYPES)[number];
export type ReportStatus = (typeof REPORT_STATUSES)[number];
export type ReportReason = (typeof REPORT_REASONS)[number];

export interface IReport {
  reporter: Types.ObjectId;
  targetType: "LISTING" | "USER";
  targetId: Types.ObjectId;
  type: ReportType;
  reason: ReportReason;
  description: string;
  evidence?: {
    url: string;
    publicId: string;
  }[];
  status: ReportStatus;
  reviewedBy?: Types.ObjectId;
  adminNote?: string;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReportQuery {
  status?: ReportStatus;
  targetType?: "LISTING" | "USER";
  page?: number;
  limit?: number;
}
