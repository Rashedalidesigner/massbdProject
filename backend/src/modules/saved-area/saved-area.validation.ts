import { z } from "zod";

const listingTypes = [
  "BACHELOR_FLAT",
  "MESS_SEAT",
  "SUBLET",
  "HOSTEL",
] as const;

const genderPreferences = ["MALE", "FEMALE", "ANY"] as const;

const rentFields = {
  minRent: z.coerce.number().min(0).optional(),
  maxRent: z.coerce.number().min(0).optional(),
};

const areaFields = {
  district: z.string().trim().min(2).max(100),
  area: z.string().trim().min(2).max(100),
  thana: z.string().trim().max(100).optional(),
  listingTypes: z.array(z.enum(listingTypes)).optional(),
  ...rentFields,
  genderPreference: z.enum(genderPreferences).optional(),
};

export const createSavedAreaSchema = z.object({
  body: z
    .object(areaFields)
    .refine(
      (data) =>
        data.minRent === undefined ||
        data.maxRent === undefined ||
        data.minRent <= data.maxRent,
      {
        message: "Minimum rent cannot be greater than maximum rent",
        path: ["minRent"],
      },
    ),
});

export const updateSavedAreaSchema = z.object({
  params: z.object({
    savedAreaId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid saved area ID"),
  }),

  body: z
    .object({
      district: areaFields.district.optional(),
      area: areaFields.area.optional(),
      thana: areaFields.thana,
      listingTypes: areaFields.listingTypes,
      minRent: areaFields.minRent,
      maxRent: areaFields.maxRent,
      genderPreference: areaFields.genderPreference,
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field is required",
    })
    .refine(
      (data) =>
        data.minRent === undefined ||
        data.maxRent === undefined ||
        data.minRent <= data.maxRent,
      {
        message: "Minimum rent cannot be greater than maximum rent",
        path: ["minRent"],
      },
    ),
});

export const savedAreaIdSchema = z.object({
  params: z.object({
    savedAreaId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid saved area ID"),
  }),
});