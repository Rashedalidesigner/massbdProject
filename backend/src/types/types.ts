
import { Types } from "mongoose";

import type { IAuthUser } from "../modules/auth/auth.interface.js";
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
  "notification:new": (notification: NotificationSocketPayload) => void;

  "socket:connected": (data: {
    userId: string;
    message: string;
  }) => void;
}

export interface InterServerEvents {}

export interface NotificationSocketPayload {
  _id: string;
  recipient: string;
  sender?: string;
  type: string;
  title: string;
  message: string;
  relatedId?: string;
  relatedModel?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Events sent from frontend to backend
export interface ClientToServerEvents {
  "notification:join": () => void;
}

// Events sent from backend to frontend
export interface ServerToClientEvents {
  "notification:new": (
    notification: NotificationSocketPayload,
  ) => void;

  "socket:error": (message: string) => void;
}

// Server-to-server events
export interface InterServerEvents {
  ping: () => void;
}

// Socket connection data

export interface MessageSocketPayload {
  _id: string;
  conversation: string;
  sender: string;
  type: "TEXT" | "IMAGE" | "FILE";
  content?: string;
  fileUrl?: string;
  createdAt: string;
}

export interface ClientToServerEvents {
  // Client does not need to join arbitrary rooms.
}

export interface ServerToClientEvents {
  "notification:new": (notification: NotificationSocketPayload) => void;
  "message:new": (message: MessageSocketPayload) => void;
  "socket:error": (message: string) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface MessageReadPayload {
  conversationId: string;
  readerId: string;
  messageIds: string[];
  readAt: string;
}

export interface MessageUnreadCountPayload {
  conversationId: string;
  unreadCount: number;
}

export interface ClientToServerEvents {
  // No arbitrary room-joining events.
}

export interface ServerToClientEvents {
  "notification:new": (notification: NotificationSocketPayload) => void;
  "message:new": (message: MessageSocketPayload) => void;
  "message:read": (payload: MessageReadPayload) => void;
  "socket:error": (message: string) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  user?: IAuthUser;
}