
import type { Types } from "mongoose";

import type {
  AMENITIES,
  GENDER_PREFERENCES,
  LISTING_STATUSES,
  LISTING_TYPES,
} from "./listing.constant.js";

export type ListingType = (typeof LISTING_TYPES)[number];

export type ListingStatus = (typeof LISTING_STATUSES)[number];

export type GenderPreference =
  (typeof GENDER_PREFERENCES)[number];

export type Amenity = (typeof AMENITIES)[number];

export type ListingSort =
  | "newest"
  | "oldest"
  | "rent_low"
  | "rent_high"
  | "most_viewed";

export interface IListingImage {
  url: string;
  publicId: string;
}

export interface IListingCoordinates {
  lat?: number;
  lng?: number;
}

export interface IListingLocation {
  district: string;
  area: string;
  thana?: string;
  address: string;
  coordinates?: IListingCoordinates;
}

export interface IListingRent {
  amount: number;
  serviceCharge: number;
  utilityCharge: number;
  securityDeposit: number;
}

export interface IHouseRules {
  smokingAllowed: boolean;
  guestsAllowed: boolean;
  otherRules?: string;
}

export interface IListing {
  owner: Types.ObjectId;

  title: string;
  description: string;

  listingType: ListingType;

  location: IListingLocation;

  rent: IListingRent;

  genderPreference: GenderPreference;

  availableFrom: Date;

  amenities: Amenity[];

  houseRules: IHouseRules;

  images: IListingImage[];

  // Seat Management
  totalSeats: number;
  availableSeats: number;

  // Listing Status
  status: ListingStatus;

  // Verification
  isVerified: boolean;

  // Statistics
  views: number;

  createdAt: Date;
  updatedAt: Date;
}

export interface IListingQuery {
  search?: string;

  district?: string;
  area?: string;
  thana?: string;

  listingType?: ListingType;
  genderPreference?: GenderPreference;

  status?: ListingStatus;

  minRent?: number;
  maxRent?: number;

  availableFrom?: string;

  amenities?: Amenity[];

  page?: number;
  limit?: number;

  sort?: ListingSort;
}
