
import { Schema, model } from "mongoose";

const wishlistSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    listing: {
      type: Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

wishlistSchema.index(
  { user: 1, listing: 1 },
  { unique: true }
);

export const Wishlist = model(
  "Wishlist",
  wishlistSchema
);
