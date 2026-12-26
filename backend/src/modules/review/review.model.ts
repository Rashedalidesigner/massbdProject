
import mongoose, {
  Schema,
  type Model,
  Types,
} from "mongoose";

export interface IReview {
  reviewer: Types.ObjectId;
  owner: Types.ObjectId;
  listing: Types.ObjectId;
  rating: number;
  comment: string;
  isVerifiedVisit: boolean;

  isHidden: boolean;
  hiddenAt?: Date;
  hiddenBy?: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    reviewer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    listing: {
      type: Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      required: true,
      trim: true,
    },

    isVerifiedVisit: {
      type: Boolean,
      default: false,
    },

    isHidden: {
      type: Boolean,
      default: false,
      index: true,
    },

    hiddenAt: {
      type: Date,
    },

    hiddenBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

reviewSchema.index(
  { reviewer: 1, listing: 1 },
  { unique: true },
);

reviewSchema.index({
  listing: 1,
  isHidden: 1,
  createdAt: -1,
});

reviewSchema.index({
  listing: 1,
  isHidden: 1,
  createdAt: -1,
});

reviewSchema.index({
  owner: 1,
  isHidden: 1,
  createdAt: -1,
});

reviewSchema.index({
  reviewer: 1,
  createdAt: -1,
});

reviewSchema.index({
  listing: 1,
  isHidden: 1,
  rating: -1,
});

export const Review: Model<IReview> =
  (mongoose.models.Review as Model<IReview>) ||
  mongoose.model<IReview>("Review", reviewSchema);
