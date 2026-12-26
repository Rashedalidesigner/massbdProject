
import mongoose, { Schema, type Model } from "mongoose";

import type { IRoommateProfile } from "./roommate.interface.js";

import {
  ROOMMATE_GENDER,
  ROOMMATE_OCCUPATION,
  ROOMMATE_SMOKING,
  ROOMMATE_CLEANLINESS,
  ROOMMATE_SLEEP_SCHEDULE,
  ROOMMATE_FOOD_PREFERENCE,
  ROOMMATE_GENDER_PREFERENCE,
} from "./roommate.constant.js";

const roommateSchema = new Schema<IRoommateProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    age: {
      type: Number,
      required: true,
      min: 18,
      max: 100,
    },

    gender: {
      type: String,
      enum: ROOMMATE_GENDER,
      required: true,
    },

    occupation: {
      type: String,
      enum: ROOMMATE_OCCUPATION,
      required: true,
    },

    bio: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    budget: {
      min: {
        type: Number,
        required: true,
        min: 0,
      },
      max: {
        type: Number,
        required: true,
        min: 0,
      },
    },

    preferredLocations: [
      {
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
      },
    ],

    genderPreference: {
      type: String,
      enum: ROOMMATE_GENDER_PREFERENCE,
      required: true,
      default: "ANY",
    },

    lifestyle: {
      smoking: {
        type: String,
        enum: ROOMMATE_SMOKING,
        required: true,
      },

      cleanliness: {
        type: String,
        enum: ROOMMATE_CLEANLINESS,
        required: true,
      },

      sleepSchedule: {
        type: String,
        enum: ROOMMATE_SLEEP_SCHEDULE,
        required: true,
      },

      foodPreference: {
        type: String,
        enum: ROOMMATE_FOOD_PREFERENCE,
        required: true,
      },
    },

    moveInDate: {
      type: Date,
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

roommateSchema.index({ isActive: 1 });
roommateSchema.index({
  "preferredLocations.district": 1,
  "preferredLocations.area": 1,
});

roommateSchema.pre("validate", function () {
  if (this.budget && this.budget.min > this.budget.max) {
    this.invalidate(
      "budget.max",
      "Maximum budget must be greater than or equal to minimum budget",
    );
  }
});

export const RoommateProfile: Model<IRoommateProfile> =
  (mongoose.models.RoommateProfile as Model<IRoommateProfile>) ||
  mongoose.model<IRoommateProfile>(
    "RoommateProfile",
    roommateSchema,
  );
