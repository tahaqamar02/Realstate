import { z } from "zod";
import { CATEGORY_VALUES, PROPERTY_TYPE_VALUES, PURPOSE_VALUES } from "@/lib/search-filters";

const positiveIntString = z
  .string()
  .regex(/^\d+$/)
  .transform((value) => Number(value));

const optionalPositiveInt = z
  .union([z.string(), z.undefined()])
  .transform((value) => {
    if (!value) {
      return undefined;
    }

    const parsed = positiveIntString.safeParse(value);
    if (!parsed.success) {
      return undefined;
    }

    return parsed.data;
  });

export const propertySearchSchema = z.object({
  q: z.string().trim().max(120).optional(),
  city: z.string().trim().max(80).optional(),
  purpose: z.enum(PURPOSE_VALUES).optional(),
  category: z.enum(CATEGORY_VALUES).optional(),
  type: z.enum(PROPERTY_TYPE_VALUES).optional(),
  minPrice: optionalPositiveInt,
  maxPrice: optionalPositiveInt,
  page: optionalPositiveInt,
});

export type PropertySearchInput = z.infer<typeof propertySearchSchema>;
