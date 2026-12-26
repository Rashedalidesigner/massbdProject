
export const BOOKING_STATUS = [
  "PENDING",
  "CONFIRMED",
  "REJECTED",
  "CANCELLED",
  "COMPLETED",
] as const;

export type BookingStatus =
  (typeof BOOKING_STATUS)[number];
