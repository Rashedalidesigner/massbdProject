
import mongoose, { Schema, type Model } from "mongoose";

import type { IReport } from "./report.interface.js";

const reportSchema = new Schema<IReport>(
  {
    reporter: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    targetType: {
      type: String,
      enum: ["LISTING", "USER"],
      required: true,
    },

    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "targetType",
    },

    type: {
      type: String,
      enum: [
        "LISTING",
        "USER",
        "FRAUD",
        "SPAM",
        "INAPPROPRIATE_CONTENT",
        "OTHER",
      ],
      required: true,
    },

    reason: {
      type: String,
      enum: [
        "FAKE_LISTING",
        "WRONG_INFORMATION",
        "SCAM_OR_FRAUD",
        "HARASSMENT",
        "SPAM",
        "INAPPROPRIATE_CONTENT",
        "DUPLICATE_LISTING",
        "OTHER",
      ],
      required: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },

    evidence: [
      {
        url: {
          type: String,
          required: true,
        },
        publicId: {
          type: String,
          required: true,
        },
        _id: false,
      },
    ],

    status: {
      type: String,
      enum: ["PENDING", "UNDER_REVIEW", "RESOLVED", "REJECTED"],
      default: "PENDING",
      index: true,
    },

    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    adminNote: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    reviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Prevent duplicate active reports from the same user
reportSchema.index(
  {
    reporter: 1,
    targetType: 1,
    targetId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["PENDING", "UNDER_REVIEW"] },
    },
  },
);

// Admin report filtering
reportSchema.index({
  status: 1,
  createdAt: -1,
});

reportSchema.index({
  targetType: 1,
  targetId: 1,
});

export const Report: Model<IReport> =
  (mongoose.models.Report as Model<IReport>) ||
  mongoose.model<IReport>("Report", reportSchema);
