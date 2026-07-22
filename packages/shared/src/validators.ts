/**
 * Reusable Zod validators for cross-app input validation.
 *
 * Prefer importing these primitives over duplicating regex and refinement
 * logic in API routes, web forms, and mobile serializers.
 */

import { z } from "zod";
import { CURRENCY_CODES, TIMEZONES } from "./constants.js";

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

/** URL-safe slug: lowercase alphanumeric segments separated by hyphens. */
export const slugSchema = z
  .string()
  .min(2, "Slug must be at least 2 characters")
  .max(64, "Slug must be at most 64 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug must contain only lowercase letters, numbers, and hyphens",
  );

export type Slug = z.infer<typeof slugSchema>;

/** CUID-ish identifier: starts with 'c', 20–32 alphanumeric chars (Prisma default). */
export const cuidSchema = z
  .string()
  .min(20)
  .max(32)
  .regex(/^c[a-z0-9]{19,31}$/, "Invalid CUID format");

export type Cuid = z.infer<typeof cuidSchema>;

/** Generic non-empty identifier (accepts CUID, UUID, or custom ids). */
export const idSchema = z.string().min(1, "Id is required").max(128);

export type Id = z.infer<typeof idSchema>;

/** RFC 5322–ish email with normalization to lowercase. */
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Invalid email address")
  .max(320, "Email must be at most 320 characters");

export type Email = z.infer<typeof emailSchema>;

/** E.164 or common local formats; strips non-digit/plus characters before check. */
export const phoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[^\d+]/g, ""))
  .refine(
    (value) => /^\+?[1-9]\d{6,14}$/.test(value),
    "Phone must be 7–15 digits, optionally prefixed with +",
  );

export type Phone = z.infer<typeof phoneSchema>;

/** 3- or 6-digit hex color with optional leading #. */
export const hexColorSchema = z
  .string()
  .trim()
  .transform((value) => (value.startsWith("#") ? value : `#${value}`))
  .refine(
    (value) => /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(value),
    "Color must be a valid hex value (#RGB or #RRGGBB)",
  )
  .transform((value) => value.toUpperCase());

export type HexColor = z.infer<typeof hexColorSchema>;

/** IANA timezone from the curated Getero allowlist. */
export const timezoneSchema = z.enum(TIMEZONES, {
  errorMap: () => ({ message: "Timezone must be a supported IANA identifier" }),
});

export type Timezone = z.infer<typeof timezoneSchema>;

/** ISO 4217 currency code from the Getero allowlist. */
export const currencySchema = z.enum(CURRENCY_CODES, {
  errorMap: () => ({ message: "Currency must be a supported ISO 4217 code" }),
});

export type Currency = z.infer<typeof currencySchema>;

// ---------------------------------------------------------------------------
// Composite validators
// ---------------------------------------------------------------------------

export const sortDirectionSchema = z.enum(["asc", "desc"]).default("desc");

export const dateRangeSchema = z
  .object({
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
  })
  .refine(
    (range) => {
      if (!range.from || !range.to) return true;
      return new Date(range.from) <= new Date(range.to);
    },
    { message: "'from' must be before or equal to 'to'", path: ["from"] },
  );

export type DateRange = z.infer<typeof dateRangeSchema>;

export const moneyCentsSchema = z
  .number()
  .int("Amount must be whole cents")
  .nonnegative("Amount cannot be negative");

export const percentageSchema = z
  .number()
  .min(0, "Percentage cannot be negative")
  .max(100, "Percentage cannot exceed 100");

export const urlSchema = z
  .string()
  .trim()
  .url("Invalid URL")
  .max(2048, "URL must be at most 2048 characters");

export const optionalUrlSchema = z
  .union([urlSchema, z.literal("")])
  .transform((value) => (value === "" ? undefined : value))
  .optional();

export const localeSchema = z
  .string()
  .regex(/^[a-z]{2}(-[A-Z]{2})?$/, "Locale must be BCP 47 format (e.g. en-US)");

export const passwordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters")
  .max(128, "Password must be at most 128 characters")
  .refine(
    (value) => /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value),
    "Password must include uppercase, lowercase, and a digit",
  );

export const metadataSchema = z.record(z.unknown()).default({});

// ---------------------------------------------------------------------------
// Factory helpers
// ---------------------------------------------------------------------------

/** Creates a trimmed, bounded string schema with a human-readable label. */
export function boundedString(label: string, min = 1, max = 255) {
  return z
    .string()
    .trim()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);
}

/** Optional nullable string that treats empty strings as null. */
export function optionalNullableString(max = 255) {
  return z
    .union([z.string().trim().max(max), z.literal("")])
    .transform((value) => (value === "" ? null : value))
    .nullable()
    .optional();
}

/** Validates an array of unique items using an inner schema. */
export function uniqueArray<T extends z.ZodTypeAny>(item: T, maxItems = 50) {
  return z
    .array(item)
    .max(maxItems)
    .refine((items) => new Set(items).size === items.length, {
      message: "Array must not contain duplicates",
    });
}

/** Parses input and returns a typed result without throwing. */
export function safeParse<T extends z.ZodTypeAny>(
  schema: T,
  input: unknown,
): { success: true; data: z.infer<T> } | { success: false; errors: string[] } {
  const result = schema.safeParse(input);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return {
    success: false,
    errors: result.error.issues.map((issue) => {
      const path = issue.path.length ? `${issue.path.join(".")}: ` : "";
      return `${path}${issue.message}`;
    }),
  };
}

/** Coerces unknown JSON metadata through a schema, falling back on failure. */
export function parseMetadata<T extends z.ZodTypeAny>(
  schema: T,
  value: unknown,
  fallback: z.infer<T>,
): z.infer<T> {
  const result = schema.safeParse(value);
  return result.success ? result.data : fallback;
}
