
import mongoose, {
  Schema,
  type Model,
} from "mongoose";

import type {
  IPlatformSettings,
} from "./admin.interface.js";

interface IAdminActivityLog {
  admin: mongoose.Types.ObjectId;
  action: string;
  targetType: string;
  targetId?: mongoose.Types.ObjectId;
  description: string;
  metadata?: Record<string, unknown>;
  createdAt?: Date;
}

// ============================================
// 1. ADMIN ACTIVITY LOG MODEL
// ============================================

const adminActivityLogSchema =
  new Schema<IAdminActivityLog>(
    {
      admin: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
      },

      action: {
        type: String,
        required: true,
        trim: true,
        index: true,
      },

      targetType: {
        type: String,
        required: true,
        trim: true,
        index: true,
      },

      targetId: {
        type: Schema.Types.ObjectId,
        index: true,
      },

      description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000,
      },

      metadata: {
        type: Schema.Types.Mixed,
        default: {},
      },
    },
    {
      timestamps: {
        createdAt: true,
        updatedAt: false,
      },
      versionKey: false,
    },
  );

// Activity log indexes

adminActivityLogSchema.index({
  admin: 1,
  createdAt: -1,
});

adminActivityLogSchema.index({
  targetType: 1,
  targetId: 1,
  createdAt: -1,
});

adminActivityLogSchema.index({
  action: 1,
  createdAt: -1,
});

// Prevent model recompilation

export const AdminActivityLog: Model<IAdminActivityLog> =
  (mongoose.models.AdminActivityLog as
    | Model<IAdminActivityLog>
    | undefined) ||
  mongoose.model<IAdminActivityLog>(
    "AdminActivityLog",
    adminActivityLogSchema,
  );

// ============================================
// 2. PLATFORM SETTINGS MODEL
// ============================================

type IPlatformSettingsSchema = IPlatformSettings & {
  currency: string;
  timezone: string;
  maxListingImages: number;
  maxBookingSeats: number;
  commissionPercentage: number;
};

const platformSettingsSchema =
  new Schema<IPlatformSettingsSchema>(
    {
      platformName: {
        type: String,
        required: true,
        trim: true,
        default: "MessMate BD",
      },

      platformEmail: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        default: "support@messmatebd.com",
      },

      supportEmail: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        default: "support@messmatebd.com",
      },

      supportPhone: {
        type: String,
        required: true,
        trim: true,
        default: "01700000000",
      },

      currency: {
        type: String,
        required: true,
        uppercase: true,
        trim: true,
        default: "BDT",
        minlength: 3,
        maxlength: 3,
      },

      timezone: {
        type: String,
        required: true,
        trim: true,
        default: "Asia/Dhaka",
      },

      maintenanceMode: {
        type: Boolean,
        default: false,
      },

      allowRegistration: {
        type: Boolean,
        default: true,
      },

      allowListingCreation: {
        type: Boolean,
        default: true,
      },

      requireListingApproval: {
        type: Boolean,
        default: true,
      },

      maxListingImages: {
        type: Number,
        min: 1,
        max: 20,
        default: 10,
      },

      maxBookingSeats: {
        type: Number,
        min: 1,
        max: 20,
        default: 10,
      },

      commissionPercentage: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },
    },
    {
      timestamps: true,
      versionKey: false,
    },
  );

// Only one platform settings document

export const PlatformSettings: Model<IPlatformSettingsSchema> =
  (mongoose.models.PlatformSettings as
    | Model<IPlatformSettingsSchema>
    | undefined) ||
  mongoose.model<IPlatformSettingsSchema>(
    "PlatformSettings",
    platformSettingsSchema,
  );
