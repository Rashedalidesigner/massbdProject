
import { Schema, model } from "mongoose";

const conversationSchema = new Schema(
  {
    participants: [{
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    }],

    listing: {
      type: Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },

    visitRequest: {
      type: Schema.Types.ObjectId,
      ref: "VisitRequest",
    },

    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: "Message",
    },

    lastMessageAt: Date,

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

conversationSchema.index({
  participants: 1,
  lastMessageAt: -1,
});

export const Conversation = model(
  "Conversation",
  conversationSchema
);
