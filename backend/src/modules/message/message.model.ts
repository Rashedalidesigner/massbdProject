
import mongoose, {
  Schema,
  type Model,
} from "mongoose";

import type { IMessage } from "./message.interface.js";
import { MESSAGE_TYPES } from "./message.constant.js";

const messageSchema = new Schema<IMessage>(
  {
    conversation: {
      type: Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },

    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: MESSAGE_TYPES,
      default: "TEXT",
      required: true,
    },

    content: {
      type: String,
      trim: true,
      maxlength: 5000,
    },

    fileUrl: {
      type: String,
      default: null,
    },

    filePublicId: {
      type: String,
      default: null,
    },

    readBy: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    deletedFor: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

messageSchema.index({
  conversation: 1,
  createdAt: -1,
});

messageSchema.index({
  conversation: 1,
  sender: 1,
});

export const Message: Model<IMessage> =
  (mongoose.models.Message as Model<IMessage>) ||
  mongoose.model<IMessage>("Message", messageSchema);
