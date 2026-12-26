
import mongoose, {
  Schema,
  type Model,
} from "mongoose";

import type { IListing } from "./listing.interface.js";

const listingSchema = new Schema<IListing>(
  {
    // Listing Owner
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Basic Information
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 120,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 30,
      maxlength: 5000,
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
      index: true,
    },

    // Location Information
    location: {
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

      address: {
        type: String,
        required: true,
        trim: true,
        select: false,
      },

      coordinates: {
        lat: {
          type: Number,
          min: -90,
          max: 90,
        },

        lng: {
          type: Number,
          min: -180,
          max: 180,
        },
      },
    },

    // Rent Information
    rent: {
      amount: {
        type: Number,
        required: true,
        min: 0,
      },

      serviceCharge: {
        type: Number,
        default: 0,
        min: 0,
      },

      utilityCharge: {
        type: Number,
        default: 0,
        min: 0,
      },

      securityDeposit: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    // Gender Preference
    genderPreference: {
      type: String,
      enum: [
        "MALE",
        "FEMALE",
        "ANY",
      ],
      required: true,
    },

    // Availability Date
    availableFrom: {
      type: Date,
      required: true,
    },

    // Amenities
    amenities: [
      {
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
      },
    ],

    // House Rules
    houseRules: {
      smokingAllowed: {
        type: Boolean,
        default: false,
      },

      guestsAllowed: {
        type: Boolean,
        default: true,
      },

      otherRules: {
        type: String,
        trim: true,
        maxlength: 1000,
      },
    },

    // Listing Images
    images: [
      {
        url: {
          type: String,
          required: true,
          trim: true,
        },

        publicId: {
          type: String,
          required: true,
          trim: true,
        },
      },
    ],

    // Seat Management
    totalSeats: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Total seats must be an integer",
      },
    },

    availableSeats: {
      type: Number,
      required: true,
      default: 1,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Available seats must be an integer",
      },
    },

    // Listing Status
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
      required: true,
      index: true,
    },

    // Admin Verification
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Listing Views
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// ========================================
// Custom Validation
// ========================================

listingSchema.pre("validate", function () {
  if (this.availableSeats > this.totalSeats) {
    this.invalidate(
      "availableSeats",
      "Available seats cannot exceed total seats",
    );
  }

  if (this.totalSeats < 1) {
    this.invalidate(
      "totalSeats",
      "Total seats must be at least 1",
    );
  }

  if (this.availableSeats < 0) {
    this.invalidate(
      "availableSeats",
      "Available seats cannot be negative",
    );
  }
});

// ========================================
// Database Indexes
// ========================================

// Owner listings
listingSchema.index({
  owner: 1,
  createdAt: -1,
});

// Location-based search
listingSchema.index({
  "location.district": 1,
  "location.area": 1,
  status: 1,
});

// Rent and listing type filter
listingSchema.index({
  "rent.amount": 1,
  listingType: 1,
  status: 1,
});

// Public listing search
listingSchema.index({
  status: 1,
  isVerified: 1,
  availableSeats: 1,
  createdAt: -1,
});

// Latest listings
listingSchema.index({
  createdAt: -1,
});

// ========================================
// Export Model
// ========================================

export const Listing: Model<IListing> =
  (mongoose.models.Listing as Model<IListing>) ||
  mongoose.model<IListing>("Listing", listingSchema);
