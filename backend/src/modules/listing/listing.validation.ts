import { z } from "zod";

import {
  AMENITIES,
  GENDER_PREFERENCES,
  LISTING_TYPES,
} from "./listing.constant.js";

const locationSchema = z.object({
  district: z.string().trim().min(1),
  area: z.string().trim().min(1),
  thana: z.string().trim().optional(),
  address: z.string().trim().min(5),

  coordinates: z
    .object({
      lat: z.number().min(-90).max(90).optional(),
      lng: z.number().min(-180).max(180).optional(),
    })
    .optional(),
});

const rentSchema = z.object({
  amount: z.number().min(0),

  serviceCharge: z.number().min(0).default(0),

  utilityCharge: z.number().min(0).default(0),

  securityDeposit: z.number().min(0).default(0),
});

const houseRulesSchema = z.object({
  smokingAllowed: z.boolean().default(false),

  guestsAllowed: z.boolean().default(true),

  otherRules: z.string().max(1000).optional(),
});

const imageSchema = z.object({
  url: z.string().url(),

  publicId: z.string().min(1),
});

export const createListingSchema = z.object({
  body: z.object({
    title: z.string().trim().min(10).max(120),

    description: z.string().min(30).max(5000),

    listingType: z.enum(LISTING_TYPES),

    location: locationSchema,

    rent: rentSchema,

    genderPreference: z.enum(GENDER_PREFERENCES),

    availableFrom: z.coerce.date(),

    amenities: z.array(z.enum(AMENITIES)).default([]),

    houseRules: houseRulesSchema.default({
      smokingAllowed: false,
      guestsAllowed: true,
    }),

    images: z.array(imageSchema).min(1).max(10),

    totalSeats: z.number().int().min(1).default(1),

    availableSeats: z.number().int().min(0).default(1),
  }).superRefine((data, ctx) => {
    if (data.availableSeats > data.totalSeats) {
      ctx.addIssue({
        code: "custom",
        path: ["availableSeats"],
        message: "Available seats cannot exceed total seats",
      });
    }
  }),
});

export const updateListingSchema = z.object({
  body: z.object({
    title: z.string().trim().min(10).max(120).optional(),

    description: z.string().min(30).max(5000).optional(),

    listingType: z.enum(LISTING_TYPES).optional(),

    location: locationSchema.partial().optional(),

    rent: rentSchema.partial().optional(),

    genderPreference: z.enum(GENDER_PREFERENCES).optional(),

    availableFrom: z.coerce.date().optional(),

    amenities: z.array(z.enum(AMENITIES)).optional(),

    houseRules: houseRulesSchema.partial().optional(),

    images: z.array(imageSchema).min(1).max(10).optional(),

    totalSeats: z.number().int().min(1).optional(),

    availableSeats: z.number().int().min(0).optional(),
  }),
});

export const listingQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),

    district: z.string().trim().optional(),

    area: z.string().trim().optional(),

    thana: z.string().trim().optional(),

    listingType: z.enum(LISTING_TYPES).optional(),

    genderPreference: z.enum(GENDER_PREFERENCES).optional(),

    minRent: z.coerce.number().min(0).optional(),

    maxRent: z.coerce.number().min(0).optional(),

    availableFrom: z.string().optional(),

    amenities: z
      .union([
        z.string().transform((value) => value.split(",")),
        z.array(z.string()),
      ])
      .optional(),

    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),

    sort: z.enum([
      "newest",
      "oldest",
      "rent_low",
      "rent_high",
    ]).default("newest"),
  }),
});

export const availabilitySchema = z.object({
  body: z.object({
    availableSeats: z.number().int().min(0),
  }),
});