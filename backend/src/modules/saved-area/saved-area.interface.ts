import type { Types } from "mongoose";
import type {
  LISTING_TYPES,
  GENDER_PREFERENCES,
} from "./saved-area.constant.js";

export interface ISavedArea {
  user: Types.ObjectId;

  district: string;
  area: string;
  thana?: string;

  // Used for case-insensitive duplicate checking
  districtKey: string;
  areaKey: string;

  listingTypes?: (typeof LISTING_TYPES)[number][];
  minRent?: number;
  maxRent?: number;
  genderPreference?: (typeof GENDER_PREFERENCES)[number];

  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}