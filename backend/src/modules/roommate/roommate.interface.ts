
import type { Types } from "mongoose";

import type {
  ROOMMATE_GENDER,
  ROOMMATE_OCCUPATION,
  ROOMMATE_SMOKING,
  ROOMMATE_CLEANLINESS,
  ROOMMATE_SLEEP_SCHEDULE,
  ROOMMATE_FOOD_PREFERENCE,
  ROOMMATE_GENDER_PREFERENCE,
} from "./roommate.constant.js";

export interface IRoommateProfile {
  user: Types.ObjectId;

  name: string;
  age: number;
  gender: (typeof ROOMMATE_GENDER)[number];

  occupation: (typeof ROOMMATE_OCCUPATION)[number];

  bio?: string;

  budget: {
    min: number;
    max: number;
  };

  preferredLocations: {
    district: string;
    area: string;
  }[];

  genderPreference:
    (typeof ROOMMATE_GENDER_PREFERENCE)[number];

  lifestyle: {
    smoking: (typeof ROOMMATE_SMOKING)[number];
    cleanliness: (typeof ROOMMATE_CLEANLINESS)[number];
    sleepSchedule: (typeof ROOMMATE_SLEEP_SCHEDULE)[number];
    foodPreference: (typeof ROOMMATE_FOOD_PREFERENCE)[number];
  };

  moveInDate?: Date;

  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}
