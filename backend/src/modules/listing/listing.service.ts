
import { Types } from "mongoose";

import AppError from "../../utils/AppError.js";

import type {
  IListing,
  IListingQuery,
  ListingSort,
} from "./listing.interface.js";

import type { IAuthUser } from "../auth/auth.interface.js";

import { Listing } from "./listing.model.js";
import { Booking } from "../booking/booking.model.js";

// ========================================
// Helpers
// ========================================

const validateObjectId = (id: string): void => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError(400, "Invalid listing ID");
  }
};

const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const getPagination = (page = 1, limit = 10) => {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));

  return {
    page: safePage,
    limit: safeLimit,
    skip: (safePage - 1) * safeLimit,
  };
};

const sortOptions: Record<
  ListingSort,
  Record<string, 1 | -1>
> = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  rent_low: { "rent.amount": 1 },
  rent_high: { "rent.amount": -1 },
  most_viewed: { views: -1 },
};

// ========================================
// Create Listing
// ========================================

const createListing = async (
  user: IAuthUser,
  payload: Partial<IListing>,
) => {
  if (!payload.title || !payload.description || !payload.location) {
    throw new AppError(400, "Required listing information is missing");
  }

  const totalSeats = payload.totalSeats ?? 1;
  const availableSeats = payload.availableSeats ?? totalSeats;

  if (
    !Number.isInteger(totalSeats) ||
    !Number.isInteger(availableSeats) ||
    totalSeats < 1 ||
    availableSeats < 0 ||
    availableSeats > totalSeats
  ) {
    throw new AppError(400, "Invalid seat information");
  }

  const listing = await Listing.create({
    title: payload.title,
    description: payload.description,
    listingType: payload.listingType,
    location: payload.location,
    rent: payload.rent,
    genderPreference: payload.genderPreference,
    availableFrom: payload.availableFrom,
    amenities: payload.amenities,
    houseRules: payload.houseRules,
    images: payload.images,
    totalSeats,
    availableSeats,

    // System-controlled fields
    owner: new Types.ObjectId(user.userId),
    status: "PENDING_APPROVAL",
    isVerified: false,
    views: 0,
  });

  return listing;
};

// ========================================
// Get All Public Listings
// ========================================

const getAllListings = async (query: IListingQuery) => {
  const {
    search,
    district,
    area,
    thana,
    listingType,
    genderPreference,
    minRent,
    maxRent,
    availableFrom,
    amenities,
    page = 1,
    limit = 10,
    sort = "newest",
  } = query;

  const { skip, page: currentPage, limit: currentLimit } =
    getPagination(page, limit);

  const filter: Record<string, unknown> = {
    status: "AVAILABLE",
    isVerified: true,
    availableSeats: { $gt: 0 },
  };

  if (search?.trim()) {
    const safeSearch = escapeRegex(search.trim());

    filter.$or = [
      { title: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
      { "location.area": { $regex: safeSearch, $options: "i" } },
      { "location.district": { $regex: safeSearch, $options: "i" } },
    ];
  }

  if (district?.trim()) {
    filter["location.district"] = {
      $regex: escapeRegex(district.trim()),
      $options: "i",
    };
  }

  if (area?.trim()) {
    filter["location.area"] = {
      $regex: escapeRegex(area.trim()),
      $options: "i",
    };
  }

  if (thana?.trim()) {
    filter["location.thana"] = {
      $regex: escapeRegex(thana.trim()),
      $options: "i",
    };
  }

  if (listingType) {
    filter.listingType = listingType;
  }

  if (genderPreference) {
    filter.genderPreference = genderPreference;
  }

  if (minRent !== undefined || maxRent !== undefined) {
    const rentFilter: Record<string, number> = {};

    if (minRent !== undefined) {
      rentFilter.$gte = minRent;
    }

    if (maxRent !== undefined) {
      rentFilter.$lte = maxRent;
    }

    filter["rent.amount"] = rentFilter;
  }

  if (availableFrom) {
    const date = new Date(availableFrom);

    if (Number.isNaN(date.getTime())) {
      throw new AppError(400, "Invalid availability date");
    }

    filter.availableFrom = { $lte: date };
  }

  if (amenities?.length) {
    filter.amenities = {
      $all: amenities,
    };
  }

  const [listings, total] = await Promise.all([
    Listing.find(filter)
      .select("-location.address")
      .populate("owner", "name")
      .sort(sortOptions[sort] ?? sortOptions.newest)
      .skip(skip)
      .limit(currentLimit)
      .lean(),

    Listing.countDocuments(filter),
  ]);

  return {
    meta: {
      page: currentPage,
      limit: currentLimit,
      total,
      totalPages: Math.ceil(total / currentLimit),
    },
    data: listings,
  };
};

// ========================================
// Get Single Public Listing
// ========================================

const getSingleListing = async (id: string) => {
  validateObjectId(id);

  const listing = await Listing.findOneAndUpdate(
    {
      _id: id,
      status: "AVAILABLE",
      isVerified: true,
      availableSeats: { $gt: 0 },
    },
    {
      $inc: { views: 1 },
    },
    {
      new: true,
    },
  )
    .select("-location.address")
    .populate("owner", "name")
    .lean();

  if (!listing) {
    throw new AppError(404, "Listing not found");
  }

  return listing;
};

// ========================================
// Get My Listings
// ========================================

const getMyListings = async (user: IAuthUser) => {
  const listings = await Listing.find({
    owner: new Types.ObjectId(user.userId),
  })
    .select("+location.address")
    .sort({ createdAt: -1 })
    .lean();

  return listings;
};

// ========================================
// Update Listing
// ========================================

const updateListing = async (
  user: IAuthUser,
  id: string,
  payload: Partial<IListing>,
) => {
  validateObjectId(id);

  const listing = await Listing.findOne({
    _id: id,
    owner: new Types.ObjectId(user.userId),
  });

  if (!listing) {
    throw new AppError(404, "Listing not found");
  }

  if (
    listing.status === "BOOKED" ||
    listing.status === "RENTED_OUT" ||
    listing.status === "CLOSED"
  ) {
    throw new AppError(
      400,
      "This listing cannot be edited in its current status",
    );
  }

  // Count already reserved seats.
  const reservedSeats = listing.totalSeats - listing.availableSeats;

  const newTotalSeats = payload.totalSeats ?? listing.totalSeats;
  const newAvailableSeats =
    payload.availableSeats ?? listing.availableSeats;

  if (
    !Number.isInteger(newTotalSeats) ||
    !Number.isInteger(newAvailableSeats) ||
    newTotalSeats < 1 ||
    newAvailableSeats < 0
  ) {
    throw new AppError(400, "Invalid seat information");
  }

  // Never allow the owner to remove already reserved seats.
  if (newTotalSeats < reservedSeats + newAvailableSeats) {
    throw new AppError(
      400,
      `You have ${reservedSeats} reserved seats. Total seats must be at least ${reservedSeats + newAvailableSeats}`,
    );
  }

  // Basic fields
  if (payload.title !== undefined) {
    listing.title = payload.title;
  }

  if (payload.description !== undefined) {
    listing.description = payload.description;
  }

  if (payload.listingType !== undefined) {
    listing.listingType = payload.listingType;
  }

  if (payload.genderPreference !== undefined) {
    listing.genderPreference = payload.genderPreference;
  }

  if (payload.availableFrom !== undefined) {
    listing.availableFrom = payload.availableFrom;
  }

  // Location fields
  if (payload.location) {
    const location = payload.location;

    if (location.district !== undefined) {
      listing.set("location.district", location.district);
    }

    if (location.area !== undefined) {
      listing.set("location.area", location.area);
    }

    if (location.thana !== undefined) {
      listing.set("location.thana", location.thana);
    }

    if (location.address !== undefined) {
      listing.set("location.address", location.address);
    }

    if (location.coordinates !== undefined) {
      listing.set("location.coordinates", location.coordinates);
    }
  }

  // Rent fields
  if (payload.rent) {
    if (payload.rent.amount !== undefined) {
      listing.set("rent.amount", payload.rent.amount);
    }

    if (payload.rent.serviceCharge !== undefined) {
      listing.set(
        "rent.serviceCharge",
        payload.rent.serviceCharge,
      );
    }

    if (payload.rent.utilityCharge !== undefined) {
      listing.set(
        "rent.utilityCharge",
        payload.rent.utilityCharge,
      );
    }

    if (payload.rent.securityDeposit !== undefined) {
      listing.set(
        "rent.securityDeposit",
        payload.rent.securityDeposit,
      );
    }
  }

  // House rules
  if (payload.houseRules) {
    if (payload.houseRules.smokingAllowed !== undefined) {
      listing.set(
        "houseRules.smokingAllowed",
        payload.houseRules.smokingAllowed,
      );
    }

    if (payload.houseRules.guestsAllowed !== undefined) {
      listing.set(
        "houseRules.guestsAllowed",
        payload.houseRules.guestsAllowed,
      );
    }

    if (payload.houseRules.otherRules !== undefined) {
      listing.set(
        "houseRules.otherRules",
        payload.houseRules.otherRules,
      );
    }
  }

  if (payload.amenities !== undefined) {
    listing.amenities = payload.amenities;
  }

  if (payload.images !== undefined) {
    listing.images = payload.images;
  }

  listing.totalSeats = newTotalSeats;
  listing.availableSeats = newAvailableSeats;

  // Re-approval after editing listing information.
  listing.status = "PENDING_APPROVAL";
  listing.isVerified = false;

  await listing.save();

  return listing;
};

// ========================================
// Delete Listing
// ========================================

const deleteListing = async (
  user: IAuthUser,
  id: string,
) => {
  validateObjectId(id);

  const listing = await Listing.findOne({
    _id: id,
    owner: new Types.ObjectId(user.userId),
  });

  if (!listing) {
    throw new AppError(404, "Listing not found");
  }

  // Never delete a listing with active bookings.
  const activeBooking = await Booking.exists({
    listing: listing._id,
    status: { $in: ["PENDING", "CONFIRMED"] },
  });

  if (activeBooking) {
    throw new AppError(
      409,
      "This listing has active bookings and cannot be deleted",
    );
  }

  if (
    listing.status === "BOOKED" ||
    listing.status === "RENTED_OUT"
  ) {
    throw new AppError(
      400,
      "Booked or rented listing cannot be deleted",
    );
  }

  await listing.deleteOne();

  return null;
};

// ========================================
// Update Availability
// ========================================

const updateAvailability = async (
  user: IAuthUser,
  id: string,
  availableSeats: number,
) => {
  validateObjectId(id);

  if (!Number.isInteger(availableSeats) || availableSeats < 0) {
    throw new AppError(400, "Invalid available seats");
  }

  const listing = await Listing.findOne({
    _id: id,
    owner: new Types.ObjectId(user.userId),
  });

  if (!listing) {
    throw new AppError(404, "Listing not found");
  }

  if (
    listing.status === "BOOKED" ||
    listing.status === "RENTED_OUT" ||
    listing.status === "CLOSED"
  ) {
    throw new AppError(
      400,
      "Availability cannot be changed in the current listing status",
    );
  }

  const reservedSeats = listing.totalSeats - listing.availableSeats;

  const maximumAvailableSeats =
    listing.totalSeats - reservedSeats;

  if (availableSeats > maximumAvailableSeats) {
    throw new AppError(
      400,
      `You can set a maximum of ${maximumAvailableSeats} available seats because ${reservedSeats} seats are already reserved`,
    );
  }

  listing.availableSeats = availableSeats;

  await listing.save();

  return listing;
};

// ========================================
// Approve Listing
// ========================================

const approveListing = async (
  user: IAuthUser,
  id: string,
) => {
  validateObjectId(id);

  if (!["ADMIN", "SUPER_ADMIN"].includes(user.role)) {
    throw new AppError(
      403,
      "Only administrators can approve listings",
    );
  }

  const listing = await Listing.findOneAndUpdate(
    {
      _id: id,
      status: "PENDING_APPROVAL",
      isVerified: false,
      availableSeats: { $gt: 0 },
    },
    {
      $set: {
        status: "AVAILABLE",
        isVerified: true,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!listing) {
    throw new AppError(
      404,
      "Pending listing not found or listing has no available seats",
    );
  }

  return listing;
};

// ========================================
// Export
// ========================================

export const ListingService = {
  createListing,
  getAllListings,
  getSingleListing,
  getMyListings,
  updateListing,
  deleteListing,
  updateAvailability,
  approveListing,
};
