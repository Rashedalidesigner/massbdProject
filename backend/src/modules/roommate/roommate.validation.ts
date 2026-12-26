
import { z } from "zod";

import {
  ROOMMATE_GENDER,
  ROOMMATE_OCCUPATION,
  ROOMMATE_SMOKING,
  ROOMMATE_CLEANLINESS,
  ROOMMATE_SLEEP_SCHEDULE,
  ROOMMATE_FOOD_PREFERENCE,
  ROOMMATE_GENDER_PREFERENCE,
} from "./roommate.constant.js";

const roommateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100),

  age: z.coerce.number().int().min(18).max(100),

  gender: z.enum(ROOMMATE_GENDER),

  occupation: z.enum(ROOMMATE_OCCUPATION),

  bio: z.string().trim().max(1000).optional(),

  budget: z
    .object({
      min: z.coerce.number().min(0),
      max: z.coerce.number().min(0),
    })
    .refine((value) => value.min <= value.max, {
      message: "Maximum budget must be greater than or equal to minimum budget",
      path: ["max"],
    }),

  preferredLocations: z
    .array(
      z.object({
        district: z.string().trim().min(2),
        area: z.string().trim().min(2),
      }),
    )
    .min(1)
    .max(10),

  genderPreference: z.enum(ROOMMATE_GENDER_PREFERENCE).default("ANY"),

  lifestyle: z.object({
    smoking: z.enum(ROOMMATE_SMOKING),
    cleanliness: z.enum(ROOMMATE_CLEANLINESS),
    sleepSchedule: z.enum(ROOMMATE_SLEEP_SCHEDULE),
    foodPreference: z.enum(ROOMMATE_FOOD_PREFERENCE),
  }),

  moveInDate: z.coerce.date().optional(),
});

const updateRoommateProfileSchema = roommateProfileSchema
  .partial()
  .extend({
    budget: roommateProfileSchema.shape.budget.optional(),
    preferredLocations:
      roommateProfileSchema.shape.preferredLocations.optional(),
    lifestyle: roommateProfileSchema.shape.lifestyle.optional(),
  });

const roommateQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(20),

  district: z.string().trim().optional(),

  area: z.string().trim().optional(),

  minBudget: z.coerce.number().min(0).optional(),

  maxBudget: z.coerce.number().min(0).optional(),

  gender: z.enum(ROOMMATE_GENDER).optional(),

  occupation: z.enum(ROOMMATE_OCCUPATION).optional(),
});

export const RoommateValidation = {
  roommateProfileSchema,
  updateRoommateProfileSchema,
  roommateQuerySchema,
};

export const RoommateRequestValidation = {
  create: z.object({
    body: RoommateValidation.roommateProfileSchema,
  }),

  update: z.object({
    body: RoommateValidation.updateRoommateProfileSchema,
  }),

  matches: z.object({
    query: RoommateValidation.roommateQuerySchema,
  }),
};
