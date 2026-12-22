
import { Schema, model } from "mongoose";

const savedAreaSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    district: {
      type: String,
      required: true,
    },

    area: {
      type: String,
      required: true,
    },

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

    listingTypes: [{
      type: String,
      enum: [
        "BACHELOR_FLAT",
        "MESS_SEAT",
        "SUBLET",
        "HOSTEL",
      ],
    }],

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

savedAreaSchema.index(
  { user: 1, district: 1, area: 1 },
  { unique: true }
);

export const SavedArea = model(
  "SavedArea",
  savedAreaSchema
);
