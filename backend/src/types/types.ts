
import { Types } from "mongoose";
import { IAuthUser } from "../modules/auth/auth.interface.js";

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


export interface ClientToServerEvents {
  "notification:read": (notificationId: string) => void;
}

export interface ServerToClientEvents {
  "notification:new": (notification: {
    id: string;
    title: string;
    message: string;
    createdAt: string;
  }) => void;

  "socket:connected": (data: {
    userId: string;
    message: string;
  }) => void;
}

export interface InterServerEvents {}

export interface SocketData {
  user: IAuthUser;
}
