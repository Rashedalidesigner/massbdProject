
import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    profileImage: {
      url: String,
      publicId: String,
    },

    role: {
      type: String,
      enum: ["USER", "ADMIN", "SUPER_ADMIN"],
      default: "USER",
    },

    profession: {
      type: String,
      enum: [
        "STUDENT",
        "JOB_HOLDER",
        "BUSINESS",
        "OTHER",
      ],
    },

    institution: {
      type: String,
      trim: true,
    },

    gender: {
      type: String,
      enum: ["MALE", "FEMALE", "OTHER"],
    },

    preferredAreas: [{
      district: String,
      area: String,
    }],

    budget: {
      min: {
        type: Number,
        default: 0,
      },
      max: {
        type: Number,
        default: 0,
      },
    },

    preferences: {
      smoking: {
        type: Boolean,
        default: false,
      },
      mealPreference: {
        type: String,
        enum: ["YES", "NO", "OPTIONAL"],
        default: "OPTIONAL",
      },
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    isBlocked: {
      type: Boolean,
      default: false,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type:Boolean,
      default:true
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const User = model("User", userSchema);
