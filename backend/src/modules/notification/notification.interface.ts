import type { Types } from "mongoose";
import type { NotificationType } from "./notification.constant.js";

export interface INotification {
  recipient: Types.ObjectId;
  sender?: Types.ObjectId;

  type: NotificationType;

  title: string;
  message: string;

  relatedId?: Types.ObjectId;
  relatedModel?: "Listing" | "VisitRequest" | "Conversation";

  isRead: boolean;
  readAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}