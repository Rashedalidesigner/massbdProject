import { getIO } from "../../lib/socket.js";

import type {
  MessageSocketPayload,
  MessageReadPayload,
  MessageUnreadCountPayload,
} from "../../types/types.js";

// New message event
export const emitNewMessage = (
  recipientId: string,
  message: MessageSocketPayload,
): void => {
  getIO()
    .to(`user:${recipientId}`)
    .emit("message:new", message);
};

// Message read event
export const emitMessageRead = (
  recipientId: string,
  payload: MessageReadPayload,
): void => {
  getIO()
    .to(`user:${recipientId}`)
    .emit("message:read", payload);
};

// Unread count event
export const emitUnreadCount = (
  userId: string,
  payload: MessageUnreadCountPayload,
): void => {
  (getIO()
    .to(`user:${userId}`)
    .emit as (event: string, payload: MessageUnreadCountPayload) => void)(
    "message:unread-count",
    payload,
  );
};