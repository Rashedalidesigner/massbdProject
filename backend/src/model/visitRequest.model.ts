
import { Schema, model } from "mongoose";

const visitRequestSchema = new Schema(
  {
    listing: {
      type: Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
      index: true,
    },

    seeker: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    requestedDate: {
      type: Date,
      required: true,
    },

    requestedTime: {
      type: String,
      required: true,
    },

    proposedDate: Date,
    proposedTime: String,

    message: String,

    status: {
      type: String,
      enum: [
        "PENDING",
        "ACCEPTED",
        "RESCHEDULED",
        "DECLINED",
        "COMPLETED",
        "CANCELLED",
      ],
      default: "PENDING",
      index: true,
    },

    ownerResponse: String,
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

visitRequestSchema.index({
  seeker: 1,
  listing: 1,
  status: 1,
});

export const VisitRequest = model(
  "VisitRequest",
  visitRequestSchema
);
