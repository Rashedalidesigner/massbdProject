import mongoose, {
  Schema,
  type Model,
} from "mongoose";

import type { IVisitRequest } from "./visit-request.interface.js";

const visitRequestSchema = new Schema<IVisitRequest>(
  {
    seeker: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    listing: {
      type: Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
      index: true,
    },

    visitDate: {
      type: Date,
      required: true,
    },

    message: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    status: {
      type: String,
      enum: [
        "REQUESTED",
        "ACCEPTED",
        "REJECTED",
        "CANCELLED",
        "COMPLETED",
      ],
      default: "REQUESTED",
      index: true,
    },

    ownerResponse: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    respondedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Useful for seeker and owner dashboards.
visitRequestSchema.index({
  seeker: 1,
  createdAt: -1,
});

visitRequestSchema.index({
  listing: 1,
  status: 1,
  createdAt: -1,
});

export const VisitRequest: Model<IVisitRequest> =
  (mongoose.models.VisitRequest as Model<IVisitRequest>) ||
  mongoose.model<IVisitRequest>(
    "VisitRequest",
    visitRequestSchema,
  );