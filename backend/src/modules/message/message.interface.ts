
import type { Types } from "mongoose";
import type { MessageType } from "./message.constant.js";

export interface IMessage {
  conversation: Types.ObjectId;
  sender: Types.ObjectId;
  type: MessageType;
  content?: string;
  fileUrl?: string;
  filePublicId?: string;
  readBy: Types.ObjectId[];
  deletedFor: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}