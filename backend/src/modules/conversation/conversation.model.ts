
import mongoose, {
  Schema,
  type Model,
} from "mongoose";

import type { IConversation } from "./conversation.interface.js";
import { CONVERSATION_STATUS } from "./conversation.constant.js";

const conversationSchema = new Schema<IConversation>(
  {
    participants: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
      ],
      required: true,
      validate: {
        validator: (value: mongoose.Types.ObjectId[]) => {
          return value.length === 2 &&
            !value[0]!.equals(value[1]!);
        },
        message: "A conversation must have two different participants",
      },
    },

    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },

    lastMessageAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: CONVERSATION_STATUS,
      default: "ACTIVE",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Prevent duplicate conversations between the same two users.
// participants must be sorted before creating a conversation.
conversationSchema.index(
  { participants: 1 },
  { unique: true },
);

conversationSchema.index({ lastMessageAt: -1 });

export const Conversation: Model<IConversation> =
  (mongoose.models.Conversation as Model<IConversation>) ||
  mongoose.model<IConversation>(
    "Conversation",
    conversationSchema,
  );
