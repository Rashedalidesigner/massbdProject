import type { Types } from "mongoose";

export interface IWishlist {
  user: Types.ObjectId;
  listing: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}