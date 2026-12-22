
import { Schema, model, Types } from "mongoose";

const listingSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    listingType: {
      type: String,
      enum: [
        "BACHELOR_FLAT",
        "MESS_SEAT",
        "SUBLET",
        "HOSTEL",
      ],
      required: true,
    },

    location: {
      district: {
        type: String,
        required: true,
      },

      area: {
        type: String,
        required: true,
      },

      thana: String,

      address: {
        type: String,
        required: true,
        select: false,
      },

      coordinates: {
        lat: Number,
        lng: Number,
      },
    },

    rent: {
      amount: {
        type: Number,
        required: true,
        min: 0,
      },

      serviceCharge: {
        type: Number,
        default: 0,
      },

      utilityCharge: {
        type: Number,
        default: 0,
      },
    },

    genderPreference: {
      type: String,
      enum: ["MALE", "FEMALE", "ANY"],
      required: true,
    },

    availableFrom: {
      type: Date,
      required: true,
    },

    amenities: [{
      type: String,
      enum: [
        "WIFI",
        "LIFT",
        "GENERATOR",
        "FRIDGE",
        "WATER_FILTER",
        "ATTACHED_BATH",
        "MEAL_SYSTEM",
        "PARKING",
      ],
    }],

    houseRules: {
      smokingAllowed: {
        type: Boolean,
        default: false,
      },

      guestsAllowed: {
        type: Boolean,
        default: true,
      },

      otherRules: String,
    },

    images: [{
      url: {
        type: String,
        required: true,
      },

      publicId: {
        type: String,
        required: true,
      },
    }],

    totalSeats: {
      type: Number,
      default: 1,
      min: 1,
    },

    availableSeats: {
      type: Number,
      default: 1,
      min: 0,
    },

    status: {
      type: String,
      enum: [
        "DRAFT",
        "PENDING_APPROVAL",
        "AVAILABLE",
        "BOOKED",
        "RENTED_OUT",
        "CLOSED",
      ],
      default: "PENDING_APPROVAL",
      index: true,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    views: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Search indexes
listingSchema.index({
  "location.district": 1,
  "location.area": 1,
  status: 1,
});

listingSchema.index({
  "rent.amount": 1,
  listingType: 1,
  status: 1,
});

listingSchema.index({
  createdAt: -1,
});

export const Listing = model("Listing", listingSchema);
