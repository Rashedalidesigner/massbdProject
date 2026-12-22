
import { Types } from "mongoose";

export type UserRole =
  | "USER"
  | "ADMIN"
  | "SUPER_ADMIN";

export type Profession =
  | "STUDENT"
  | "JOB_HOLDER"
  | "BUSINESS"
  | "OTHER";

export type Gender =
  | "MALE"
  | "FEMALE"
  | "OTHER";

export type ListingType =
  | "BACHELOR_FLAT"
  | "MESS_SEAT"
  | "SUBLET"
  | "HOSTEL";

export type ListingStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "AVAILABLE"
  | "BOOKED"
  | "RENTED_OUT"
  | "CLOSED";

export type VisitStatus =
  | "PENDING"
  | "ACCEPTED"
  | "RESCHEDULED"
  | "DECLINED"
  | "COMPLETED"
  | "CANCELLED";

export type ObjectId = Types.ObjectId;
