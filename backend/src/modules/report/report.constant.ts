
export const REPORT_TYPES = [
  "LISTING",
  "USER",
  "FRAUD",
  "SPAM",
  "INAPPROPRIATE_CONTENT",
  "OTHER",
] as const;

export const REPORT_STATUSES = [
  "PENDING",
  "UNDER_REVIEW",
  "RESOLVED",
  "REJECTED",
] as const;

export const REPORT_REASONS = [
  "FAKE_LISTING",
  "WRONG_INFORMATION",
  "SCAM_OR_FRAUD",
  "HARASSMENT",
  "SPAM",
  "INAPPROPRIATE_CONTENT",
  "DUPLICATE_LISTING",
  "OTHER",
] as const;

export const REPORT_MESSAGES = {
  CREATED: "Report submitted successfully",
  FETCHED: "Reports retrieved successfully",
  UPDATED: "Report status updated successfully",
  DELETED: "Report deleted successfully",
  NOT_FOUND: "Report not found",
  ALREADY_REPORTED: "You have already reported this item",
  CANNOT_REPORT_SELF: "You cannot report yourself",
  CANNOT_REPORT_OWN_LISTING: "You cannot report your own listing",
  ALREADY_REVIEWED: "This report has already been reviewed",
} as const;
