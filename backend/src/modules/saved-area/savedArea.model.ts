import mongoose, { Schema, type Model } from "mongoose";
import type { ISavedArea } from "./saved-area.interface.js";

const savedAreaSchema = new Schema<ISavedArea>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    district: {
      type: String,
      required: true,
      trim: true,
    },

    area: {
      type: String,
      required: true,
      trim: true,
    },

    thana: {
      type: String,
      trim: true,
    },

    districtKey: {
      type: String,
      required: true,
    },

    areaKey: {
      type: String,
      required: true,
    },

    listingTypes: [
      {
        type: String,
        enum: ["BACHELOR_FLAT", "MESS_SEAT", "SUBLET", "HOSTEL"],
      },
    ],

    minRent: {
      type: Number,
      min: 0,
    },

    maxRent: {
      type: Number,
      min: 0,
    },

    genderPreference: {
      type: String,
      enum: ["MALE", "FEMALE", "ANY"],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Prevent duplicate saved areas for the same user
savedAreaSchema.index(
  { user: 1, districtKey: 1, areaKey: 1 },
  { unique: true },
);

savedAreaSchema.index({ user: 1, isActive: 1 });

export const SavedArea: Model<ISavedArea> =
  (mongoose.models.SavedArea as Model<ISavedArea>) ||
  mongoose.model<ISavedArea>("SavedArea", savedAreaSchema);