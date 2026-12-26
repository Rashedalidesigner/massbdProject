
import { Types } from "mongoose";

import { emitNewNotification } from "./notification.socket.js";

import type { IAuthUser } from "../auth/auth.interface.js";
import type { NotificationType } from "./notification.constant.js";
import AppError from "../../utils/AppError.js";
import { Notification } from "./notification.model.js";


export interface ICreateNotification {
  recipient: string;
  sender?: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedId?: string;
  relatedModel?: "Listing" | "VisitRequest" | "Conversation";
}

export interface INotificationQuery {
  page?: number;
  limit?: number;
  isRead?: "true" | "false";
}

const createNotification = async (
  data: ICreateNotification,
) => {
  // Validate recipient ID
  if (!Types.ObjectId.isValid(data.recipient)) {
    throw new AppError(400, "Invalid recipient ID");
  }

  // Validate sender ID
  if (data.sender && !Types.ObjectId.isValid(data.sender)) {
    throw new AppError(400, "Invalid sender ID");
  }

  // Validate related ID
  if (data.relatedId && !Types.ObjectId.isValid(data.relatedId)) {
    throw new AppError(400, "Invalid related ID");
  }

  // Create notification document
  const notification = await Notification.create({
    recipient: new Types.ObjectId(data.recipient),

    ...(data.sender && {
      sender: new Types.ObjectId(data.sender),
    }),

    type: data.type,
    title: data.title,
    message: data.message,

    ...(data.relatedId && {
      relatedId: new Types.ObjectId(data.relatedId),
    }),

    ...(data.relatedModel && {
      relatedModel: data.relatedModel,
    }),
  });

  // Emit realtime notification
  // Database save must succeed even if socket emission fails.
  try {
    emitNewNotification(notification);
  } catch (error) {
    console.error("Notification socket emission failed:", error);
  }

  return notification;
};

// Get logged-in user's notifications
const getMyNotifications = async (
  user: IAuthUser,
  query: INotificationQuery,
) => {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(50, Math.max(1, query.limit ?? 20));

  const skip = (page - 1) * limit;

  const filter: {
    recipient: Types.ObjectId;
    isRead?: boolean;
  } = {
    recipient: new Types.ObjectId(user.userId),
  };

  if (query.isRead !== undefined) {
    filter.isRead = query.isRead === "true";
  }

  const [notifications, total] = await Promise.all([
    Notification.find(filter)
      .populate("sender", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Notification.countDocuments(filter),
  ]);

  return {
    notifications,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get unread notification count
const getUnreadCount = async (user: IAuthUser) => {
  const count = await Notification.countDocuments({
    recipient: user.userId,
    isRead: false,
  });

  return { unreadCount: count };
};

// Mark one notification as read
const markAsRead = async (
  user: IAuthUser,
  notificationId: string,
) => {
  if (!Types.ObjectId.isValid(notificationId)) {
    throw new AppError(400, "Invalid notification ID");
  }

  const notification = await Notification.findOne({
    _id: notificationId,
    recipient: user.userId,
  });

  if (!notification) {
    throw new AppError(404, "Notification not found");
  }

  // Do not change readAt if already read
  if (!notification.isRead) {
    notification.isRead = true;
    notification.readAt = new Date();

    await notification.save();
  }

  return notification;
};

// Mark all notifications as read
const markAllAsRead = async (user: IAuthUser) => {
  const result = await Notification.updateMany(
    {
      recipient: user.userId,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    },
  );

  return {
    modifiedCount: result.modifiedCount,
  };
};

// Delete one notification
const deleteNotification = async (
  user: IAuthUser,
  notificationId: string,
) => {
  if (!Types.ObjectId.isValid(notificationId)) {
    throw new AppError(400, "Invalid notification ID");
  }

  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    recipient: user.userId,
  });

  if (!notification) {
    throw new AppError(404, "Notification not found");
  }

  return notification;
};

// Delete all notifications
const deleteAllNotifications = async (user: IAuthUser) => {
  const result = await Notification.deleteMany({
    recipient: user.userId,
  });

  return {
    deletedCount: result.deletedCount,
  };
};

export const NotificationService = {
  createNotification,
  getMyNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
};
