
import type { Types } from "mongoose";

import type {
  ConversationStatus,
} from "./conversation.constant.js";

export interface IConversation {
  participants: [Types.ObjectId, Types.ObjectId];

  participantKey: string;

  lastMessage?: Types.ObjectId | null;

  lastMessageAt?: Date | null;

  status: ConversationStatus;

  blockedBy?: Types.ObjectId | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export interface IConversationQuery {
  page?: number;
  limit?: number;
}
