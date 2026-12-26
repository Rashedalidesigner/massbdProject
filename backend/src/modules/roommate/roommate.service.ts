
import { Types } from "mongoose";

import { RoommateProfile } from "./roommate.model.js";

import type { IAuthUser } from "../auth/auth.interface.js";
import AppError from "../../utils/AppError.js";


// ==========================================
// Types
// ==========================================

interface ICreateRoommateProfile {
  name: string;
  age: number;

  gender: "MALE" | "FEMALE" | "OTHER";

  occupation:
    | "STUDENT"
    | "JOB_HOLDER"
    | "BUSINESS"
    | "FREELANCER"
    | "OTHER";

  bio?: string;

  budget: {
    min: number;
    max: number;
  };

  preferredLocations: {
    district: string;
    area: string;
  }[];

  genderPreference: "MALE" | "FEMALE" | "ANY";

  lifestyle: {
    smoking: "NO" | "YES" | "OCCASIONALLY";

    cleanliness:
      | "VERY_CLEAN"
      | "MODERATE"
      | "FLEXIBLE";

    sleepSchedule:
      | "EARLY_BIRD"
      | "NIGHT_OWL"
      | "FLEXIBLE";

    foodPreference:
      | "VEGETARIAN"
      | "NON_VEGETARIAN"
      | "ANY";
  };

  moveInDate?: Date;
}

interface IRoommateQuery {
  page?: number;
  limit?: number;

  district?: string;
  area?: string;

  minBudget?: number;
  maxBudget?: number;

  gender?: string;
  occupation?: string;
}

interface IMatchingScore {
  total: number;
  location: number;
  budget: number;
  gender: number;
  occupation: number;
  lifestyle: number;
}

// ==========================================
// Helper Functions
// ==========================================

const normalize = (value: string): string =>
  value.trim().toLowerCase();

const toMatchingData = (profile: {
  name: string;
  age: number;
  gender: ICreateRoommateProfile["gender"];
  occupation: ICreateRoommateProfile["occupation"];
  bio?: string;
  budget: ICreateRoommateProfile["budget"];
  preferredLocations: ICreateRoommateProfile["preferredLocations"];
  genderPreference: ICreateRoommateProfile["genderPreference"];
  lifestyle: ICreateRoommateProfile["lifestyle"];
  moveInDate?: Date;
}): ICreateRoommateProfile => ({
  name: profile.name,
  age: profile.age,
  gender: profile.gender,
  occupation: profile.occupation,
  bio: profile.bio,
  budget: profile.budget,
  preferredLocations: profile.preferredLocations,
  genderPreference: profile.genderPreference,
  lifestyle: profile.lifestyle,
  moveInDate: profile.moveInDate,
});

// ==========================================
// Matching Score Functions
// ==========================================

// Location score: 30

const getLocationScore = (
  first: ICreateRoommateProfile,
  second: ICreateRoommateProfile,
): number => {
  const hasMatch = first.preferredLocations.some(
    (locationA) =>
      second.preferredLocations.some(
        (locationB) =>
          normalize(locationA.district) ===
            normalize(locationB.district) &&
          normalize(locationA.area) ===
            normalize(locationB.area),
      ),
  );

  return hasMatch ? 30 : 0;
};

// Budget score: 30

const getBudgetScore = (
  first: ICreateRoommateProfile,
  second: ICreateRoommateProfile,
): number => {
  const overlapMin = Math.max(
    first.budget.min,
    second.budget.min,
  );

  const overlapMax = Math.min(
    first.budget.max,
    second.budget.max,
  );

  if (overlapMin > overlapMax) {
    return 0;
  }

  const firstRange =
    first.budget.max - first.budget.min;

  const secondRange =
    second.budget.max - second.budget.min;

  const overlap = overlapMax - overlapMin;

  // Both budgets are the same exact amount.
  if (firstRange === 0 && secondRange === 0) {
    return 30;
  }

  // One exact budget falls inside the other's range.
  if (firstRange === 0 || secondRange === 0) {
    return 30;
  }

  const smallerRange = Math.min(
    firstRange,
    secondRange,
  );

  if (smallerRange === 0) {
    return 0;
  }

  return Math.round(
    (overlap / smallerRange) * 30,
  );
};

// Gender score: 15

const getGenderScore = (
  first: ICreateRoommateProfile,
  second: ICreateRoommateProfile,
): number => {
  const firstAcceptsSecond =
    first.genderPreference === "ANY" ||
    first.genderPreference === second.gender;

  const secondAcceptsFirst =
    second.genderPreference === "ANY" ||
    second.genderPreference === first.gender;

  return firstAcceptsSecond && secondAcceptsFirst
    ? 15
    : 0;
};

// Occupation score: 5

const getOccupationScore = (
  first: ICreateRoommateProfile,
  second: ICreateRoommateProfile,
): number => {
  return first.occupation === second.occupation ? 5 : 0;
};

// Lifestyle score: 25

const getLifestyleScore = (
  first: ICreateRoommateProfile,
  second: ICreateRoommateProfile,
): number => {
  let score = 0;

  if (
    first.lifestyle.smoking ===
    second.lifestyle.smoking
  ) {
    score += 5;
  }

  if (
    first.lifestyle.cleanliness ===
    second.lifestyle.cleanliness
  ) {
    score += 5;
  }

  if (
    first.lifestyle.sleepSchedule ===
    second.lifestyle.sleepSchedule
  ) {
    score += 5;
  }

  if (
    first.lifestyle.foodPreference ===
      second.lifestyle.foodPreference ||
    first.lifestyle.foodPreference === "ANY" ||
    second.lifestyle.foodPreference === "ANY"
  ) {
    score += 5;
  }

  // Remaining 5 points: occupation is scored separately.
  // Lifestyle maximum is 20 points.
  return score;
};

// Calculate total matching score

const calculateMatchingScore = (
  first: ICreateRoommateProfile,
  second: ICreateRoommateProfile,
): IMatchingScore => {
  const location = getLocationScore(first, second);
  const budget = getBudgetScore(first, second);
  const gender = getGenderScore(first, second);
  const occupation = getOccupationScore(first, second);
  const lifestyle = getLifestyleScore(first, second);

  return {
    total:
      location +
      budget +
      gender +
      occupation +
      lifestyle,
    location,
    budget,
    gender,
    occupation,
    lifestyle,
  };
};

// Location query filter

const hasMatchingLocation = (
  profile: ICreateRoommateProfile,
  district?: string,
  area?: string,
): boolean => {
  if (!district && !area) {
    return true;
  }

  return profile.preferredLocations.some((location) => {
    const districtMatches =
      !district ||
      normalize(location.district) === normalize(district);

    const areaMatches =
      !area ||
      normalize(location.area) === normalize(area);

    return districtMatches && areaMatches;
  });
};

// ==========================================
// Create Roommate Profile
// ==========================================

const createRoommateProfile = async (
  user: IAuthUser,
  payload: ICreateRoommateProfile,
) => {
  if (!Types.ObjectId.isValid(user.userId)) {
    throw new AppError(400, "Invalid user ID");
  }

  const userId = new Types.ObjectId(user.userId);

  const existingProfile = await RoommateProfile.findOne({
    user: userId,
  });

  if (existingProfile) {
    throw new AppError(
      409,
      "Roommate profile already exists",
    );
  }

  const profile = await RoommateProfile.create({
    ...payload,
    user: userId,
  });

  return profile;
};

// ==========================================
// Get My Roommate Profile
// ==========================================

const getMyRoommateProfile = async (
  user: IAuthUser,
) => {
  const profile = await RoommateProfile.findOne({
    user: user.userId,
  });

  if (!profile) {
    throw new AppError(
      404,
      "Roommate profile not found",
    );
  }

  return profile;
};

// ==========================================
// Update Roommate Profile
// ==========================================

const updateRoommateProfile = async (
  user: IAuthUser,
  payload: Partial<ICreateRoommateProfile>,
) => {
  const existingProfile = await RoommateProfile.findOne({
    user: user.userId,
  });

  if (!existingProfile) {
    throw new AppError(
      404,
      "Roommate profile not found",
    );
  }

  // Validate merged budget values.
  const minBudget =
    payload.budget?.min ?? existingProfile.budget.min;

  const maxBudget =
    payload.budget?.max ?? existingProfile.budget.max;

  if (minBudget > maxBudget) {
    throw new AppError(
      400,
      "Minimum budget cannot be greater than maximum budget",
    );
  }

  const updateData: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined) {
      continue;
    }

    if (
      key === "budget" ||
      key === "lifestyle"
    ) {
      if (
        value &&
        typeof value === "object" &&
        !Array.isArray(value)
      ) {
        for (const [nestedKey, nestedValue] of Object.entries(value)) {
          if (nestedValue !== undefined) {
            updateData[`${key}.${nestedKey}`] =
              nestedValue;
          }
        }
      }
    } else {
      updateData[key] = value;
    }
  }

  const updatedProfile =
    await RoommateProfile.findOneAndUpdate(
      { user: user.userId },
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    );

  if (!updatedProfile) {
    throw new AppError(
      404,
      "Roommate profile not found",
    );
  }

  return updatedProfile;
};

// ==========================================
// Delete Roommate Profile
// ==========================================

const deleteRoommateProfile = async (
  user: IAuthUser,
) => {
  const profile = await RoommateProfile.findOneAndDelete({
    user: user.userId,
  });

  if (!profile) {
    throw new AppError(
      404,
      "Roommate profile not found",
    );
  }

  return {
    message: "Roommate profile deleted successfully",
  };
};

// ==========================================
// Toggle Roommate Profile
// ==========================================

const toggleRoommateProfile = async (
  user: IAuthUser,
) => {
  const profile = await RoommateProfile.findOne({
    user: user.userId,
  });

  if (!profile) {
    throw new AppError(
      404,
      "Roommate profile not found",
    );
  }

  profile.isActive = !profile.isActive;

  await profile.save();

  return profile;
};

// ==========================================
// Get Roommate Matches
// ==========================================

const getRoommateMatches = async (
  user: IAuthUser,
  query: IRoommateQuery,
) => {
  const myProfile = await RoommateProfile.findOne({
    user: user.userId,
    isActive: true,
  }).lean();

  if (!myProfile) {
    throw new AppError(
      404,
      "Create and activate your roommate profile first",
    );
  }

  const myMatchingData = toMatchingData(myProfile);

  const page = Math.max(1, query.page ?? 1);

  const limit = Math.min(
    50,
    Math.max(1, query.limit ?? 20),
  );

  const profiles = await RoommateProfile.find({
    user: {
      $ne: new Types.ObjectId(user.userId),
    },
    isActive: true,
  }).lean();

  const matches = profiles
    .map((profile) => {
      const matchingData = toMatchingData(profile);

      const matchingScore = calculateMatchingScore(
        myMatchingData,
        matchingData,
      );

      return {
        profile,
        matchingScore,
      };
    })

    // Ignore profiles with no compatibility.
    .filter((item) => item.matchingScore.total > 0)

    // Location filtering.
    .filter((item) =>
      hasMatchingLocation(
        toMatchingData(item.profile),
        query.district,
        query.area,
      ),
    )

    // Gender filtering.
    .filter((item) => {
      if (!query.gender) {
        return true;
      }

      return item.profile.gender === query.gender;
    })

    // Occupation filtering.
    .filter((item) => {
      if (!query.occupation) {
        return true;
      }

      return item.profile.occupation === query.occupation;
    })

    // Budget filtering.
    .filter((item) => {
      if (
        query.minBudget !== undefined &&
        item.profile.budget.max < query.minBudget
      ) {
        return false;
      }

      if (
        query.maxBudget !== undefined &&
        item.profile.budget.min > query.maxBudget
      ) {
        return false;
      }

      return true;
    })

    // Highest matching score first.
    .sort(
      (a, b) =>
        b.matchingScore.total -
        a.matchingScore.total,
    );

  const total = matches.length;

  const skip = (page - 1) * limit;

  const paginatedMatches = matches.slice(
    skip,
    skip + limit,
  );

  return {
    matches: paginatedMatches,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// ==========================================
// Export Service
// ==========================================

export const RoommateService = {
  createRoommateProfile,
  getMyRoommateProfile,
  updateRoommateProfile,
  deleteRoommateProfile,
  toggleRoommateProfile,
  getRoommateMatches,
};
