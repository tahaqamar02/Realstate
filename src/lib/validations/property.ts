import { z } from "zod";

function isValidImageUrl(value: string) {
  if (value.startsWith("/uploads/")) {
    return true;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const decimalString = z
  .string()
  .min(1)
  .refine((value) => {
    const parsed = Number(value);
    return Number.isFinite(parsed);
  }, "Must be a valid number");

const optionalInt = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((value) => {
    if (value === null || value === undefined || value === "") {
      return null;
    }

    const parsed = Number(value);
    if (Number.isNaN(parsed)) {
      return null;
    }

    return Math.trunc(parsed);
  });

const boundedPositiveDecimalString = (label: string, min: number, max: number) =>
  decimalString.refine((value) => {
    const parsed = Number(value);
    return parsed >= min && parsed <= max;
  }, `${label} must be between ${min} and ${max}.`);

const boundedOptionalInt = (label: string, min: number, max: number) =>
  optionalInt.refine(
    (value) => value === null || (Number.isInteger(value) && value >= min && value <= max),
    `${label} must be between ${min} and ${max}.`,
  );

export const updatePropertySchema = z.object({
  title: z.string().min(5).max(160),
  description: z.string().min(20).max(5000),
  city: z.string().min(2).max(80),
  locationText: z.string().max(200).optional().or(z.literal("")),
  purpose: z.enum(["SELL", "RENT"]),
  propertyCategory: z.enum(["HOME", "COMMERCIAL", "PLOT"]),
  propertyType: z.enum([
    "HOUSE",
    "FLAT",
    "UPPER_PORTION",
    "LOWER_PORTION",
    "GROUND_FLOOR",
    "FARM_HOUSE",
    "PENT_HOUSE",
    "ROOM",
    "SHOP",
    "OFFICE",
    "RUNNING_SHOWROOM",
    "RESIDENTIAL_PLOT",
    "COMMERCIAL_PLOT",
    "OTHER",
  ]),
  areaSize: boundedPositiveDecimalString("Area size", 0.01, 10_000_000),
  areaUnit: z.enum(["MARLA", "KANAL", "SQ_FT", "SQ_YD"]),
  price: boundedPositiveDecimalString("Price", 1, 1_000_000_000_000),
  beds: boundedOptionalInt("Bedrooms", 0, 100),
  baths: boundedOptionalInt("Bathrooms", 0, 100),
  status: z.enum(["ACTIVE", "PENDING", "REJECTED", "EXPIRED", "DELETED", "INACTIVE", "DRAFT"]),
  isInstallmentAvailable: z.boolean().optional().default(false),
  isRentalOutProperty: z.boolean().optional().default(false),
  isReadyForPossession: z.boolean().optional().default(false),
  featureNames: z.array(z.string().trim().min(1).max(80)).max(60).optional().default([]),
  imageUrls: z
    .array(z.string().trim().min(1).max(1000).refine(isValidImageUrl, "Invalid image URL"))
    .max(30)
    .optional()
    .default([]),
});

export const createPropertySchema = updatePropertySchema.extend({
  status: z
    .enum(["ACTIVE", "PENDING", "REJECTED", "EXPIRED", "DELETED", "INACTIVE", "DRAFT"])
    .optional()
    .default("DRAFT"),
});

export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;
export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
