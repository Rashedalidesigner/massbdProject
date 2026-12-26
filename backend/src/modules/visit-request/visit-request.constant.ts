export const VISIT_REQUEST_STATUSES = [
  "REQUESTED",
  "ACCEPTED",
  "REJECTED",
  "CANCELLED",
  "COMPLETED",
] as const;

export type VisitRequestStatus =
  (typeof VISIT_REQUEST_STATUSES)[number];