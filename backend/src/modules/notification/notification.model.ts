
import { Schema, model } from "mongoose";

const notificationSchema = new Schema(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    type: {
      type: String,
      enum: [
        "NEW_LISTING",
        "VISIT_REQUEST",
        "VISIT_ACCEPTED",
        "VISIT_RESCHEDULED",
        "VISIT_DECLINED",
        "NEW_MESSAGE",
        "NEW_REVIEW",
        "LISTING_APPROVED",
        "LISTING_REJECTED",
        "REPORT_UPDATE",
      ],
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    reference: {
      model: {
        type: String,
        enum: [
          "Listing",
          "VisitRequest",
          "Conversation",
          "Review",
        ],
      },

      id: Schema.Types.ObjectId,
    },

    isRead: {
      type: Boolean,
      default: false,
    },

    readAt: Date,
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

notificationSchema.index({
  recipient: 1,
  isRead: 1,
  createdAt: -1,
});

export const Notification = model(
  "Notification",
  notificationSchema
);
