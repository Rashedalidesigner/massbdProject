import type { HydratedDocument } from "mongoose";


import type { INotification } from "./notification.interface.js";
import type { NotificationSocketPayload } from "../../types/types.js";
import { getIO } from "../../lib/socket.js";

type NotificationDocument = HydratedDocument<INotification>;

export const emitNewNotification = (
  notification: NotificationDocument,
): void => {
  const io = getIO();

  const payload: NotificationSocketPayload = {
    _id: notification._id.toString(),

    recipient: notification.recipient.toString(),

    sender: notification.sender?.toString(),

    type: notification.type,

    title: notification.title,

    message: notification.message,

    relatedId: notification.relatedId?.toString(),

    relatedModel: notification.relatedModel,

    isRead: notification.isRead,

    readAt: notification.readAt?.toISOString(),

    createdAt: notification.createdAt.toISOString(),

    updatedAt: notification.updatedAt.toISOString(),
  };

  io.to(`user:${payload.recipient}`).emit(
    "notification:new",
    payload,
  );
};