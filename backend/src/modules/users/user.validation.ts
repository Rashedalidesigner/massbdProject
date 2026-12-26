import { z } from "zod";

const preferredAreaSchema = z.object({
  district: z.string().trim().min(1, "District is required"),
  area: z.string().trim().min(1, "Area is required"),
});

const budgetSchema = z.object({
  min: z.coerce.number().min(0),
  max: z.coerce.number().min(0),
}).refine(
  (value) => value.max === 0 || value.max >= value.min,
  {
    message: "Maximum budget must be greater than or equal to minimum budget",
    path: ["max"],
  },
);

const preferencesSchema = z.object({
  smoking: z.boolean(),
  mealPreference: z.enum(["YES", "NO", "OPTIONAL"]),
});

export const updateUserProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),

    profession: z.enum([
      "STUDENT",
      "JOB_HOLDER",
      "BUSINESS",
      "OTHER",
    ]).optional(),

    institution: z.string().trim().max(150).optional(),

    gender: z.enum([
      "MALE",
      "FEMALE",
      "OTHER",
    ]).optional(),

    preferredAreas: z.array(preferredAreaSchema).optional(),

    budget: budgetSchema.optional(),

    preferences: preferencesSchema.optional(),
  }).strict(),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});