
import type { Server } from "socket.io";
import type { Types } from "mongoose";

interface IAdminSocketNotification {
  _id: Types.ObjectId | string;
  recipient: Types.ObjectId | string | {
    _id: Types.ObjectId | string;
  };
  sender?: Types.ObjectId | string;
  type: string;
  title: string;
  message: string;
  relatedId?: Types.ObjectId | string;
  isRead: boolean;
  createdAt: Date;
}

const getRecipientId = (
  recipient: IAdminSocketNotification["recipient"],
): string => {
  if (
    typeof recipient === "object" &&
    "_id" in recipient
  ) {
    return recipient._id.toString();
  }

  return recipient.toString();
};

// ============================================
// SEND NOTIFICATION TO ONE USER
// ============================================

export const emitAdminNotification = (
  io: Server,
  notification: IAdminSocketNotification,
): void => {
  const userId = getRecipientId(notification.recipient);

  io.to(`user:${userId}`).emit(
    "notification:new",
    notification,
  );
};

// ============================================
// SEND BROADCAST TO MULTIPLE USERS
// ============================================

export const emitAdminBroadcast = (
  io: Server,
  notifications: IAdminSocketNotification[],
): void => {
  for (const notification of notifications) {
    emitAdminNotification(io, notification);
  }
};
