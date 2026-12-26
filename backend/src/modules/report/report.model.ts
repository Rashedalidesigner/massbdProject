
import { Schema, model } from "mongoose";

const reportSchema = new Schema(
  {
    reporter: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    targetType: {
      type: String,
      enum: ["LISTING", "USER", "REVIEW"],
      required: true,
    },

    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    reason: {
      type: String,
      enum: [
        "FAKE_LISTING",
        "SCAM",
        "WRONG_INFORMATION",
        "INAPPROPRIATE_CONTENT",
        "BROKER",
        "OTHER",
      ],
      required: true,
    },

    description: String,

    status: {
      type: String,
      enum: [
        "PENDING",
        "UNDER_REVIEW",
        "RESOLVED",
        "REJECTED",
      ],
      default: "PENDING",
    },

    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    adminNote: String,
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

reportSchema.index({
  targetType: 1,
  targetId: 1,
  status: 1,
});

export const Report = model("Report", reportSchema);
