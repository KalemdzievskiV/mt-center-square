import { z } from "zod";
import { AMENITY_KEYS } from "@/i18n/dictionaries";

/** An empty form field means "inherit the site default", i.e. store null. */
const optionalPrice = z
  .union([z.literal(""), z.coerce.number().int().min(0).max(1_000_000)])
  .transform((value) => (value === "" ? null : value));

const optionalInt = z
  .union([z.literal(""), z.coerce.number().int().min(1).max(10_000)])
  .transform((value) => (value === "" ? null : value));

const requiredPrice = z.coerce.number().int().min(0).max(1_000_000);

const tierGuests = z.coerce.number().int().min(1).max(30);

/** Reject two rows sharing a guest count — each count may be priced only once. */
function uniqueGuests<T extends { guests: number }>(rows: T[]): boolean {
  return new Set(rows.map((row) => row.guests)).size === rows.length;
}

/** Per-room price tiers: each duration may be left blank to inherit the default. */
export const roomPriceTiersSchema = z
  .array(
    z.object({
      guests: tierGuests,
      price4h: optionalPrice,
      priceOvernight: optionalPrice,
      price24h: optionalPrice,
    }),
  )
  .max(30)
  .refine(uniqueGuests, { message: "Each guest count can only be added once." });

/** Site-wide default tiers: every price is required (nothing to inherit from). */
export const defaultPriceTiersSchema = z
  .array(
    z.object({
      guests: tierGuests,
      price4h: requiredPrice,
      priceOvernight: requiredPrice,
      price24h: requiredPrice,
    }),
  )
  .min(1, "Add at least one guest-count price.")
  .max(30)
  .refine(uniqueGuests, { message: "Each guest count can only be added once." });

const amenityKey = z.enum(AMENITY_KEYS as [string, ...string[]]);

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required.")
  .max(80)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and single hyphens.",
  );

export const roomSchema = z.object({
  slug: slugSchema,
  nameMk: z.string().trim().min(1, "Macedonian name is required.").max(120),
  nameEn: z.string().trim().min(1, "English name is required.").max(120),
  descMk: z.string().trim().max(4000),
  descEn: z.string().trim().max(4000),
  capacity: z.coerce.number().int().min(1).max(30),
  sizeM2: optionalInt,
  amenities: z.array(amenityKey),
  priceTiers: roomPriceTiersSchema,
  sortOrder: z.coerce.number().int().min(0).max(9999),
  published: z.boolean(),
});

export type RoomInput = z.infer<typeof roomSchema>;

const optionalUrl = z.union([z.literal(""), z.url("Enter a valid URL.")]);

export const settingsSchema = z.object({
  priceTiers: defaultPriceTiersSchema,
  phone: z.string().trim().max(40),
  email: z.union([z.literal(""), z.email("Enter a valid email address.")]),
  addressMk: z.string().trim().max(200),
  addressEn: z.string().trim().max(200),
  facebookUrl: optionalUrl,
  instagramUrl: optionalUrl,
  mapEmbedUrl: optionalUrl,
  heroTitleMk: z.string().trim().max(120),
  heroTitleEn: z.string().trim().max(120),
  heroSubMk: z.string().trim().max(300),
  heroSubEn: z.string().trim().max(300),
  aboutMk: z.string().trim().max(1500),
  aboutEn: z.string().trim().max(1500),
  checkIn: z.string().trim().max(20),
  checkOut: z.string().trim().max(20),
});

export type SettingsInput = z.infer<typeof settingsSchema>;

/** Collapse a ZodError into `{ fieldName: firstMessage }` for form display. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    out[key] ??= issue.message;
  }
  return out;
}

/** Turn a slug-ish string into a valid slug (used to prefill from the name). */
export function slugify(input: string): string {
  const cyrillic: Record<string, string> = {
    а: "a", б: "b", в: "v", г: "g", д: "d", ѓ: "gj", е: "e", ж: "zh",
    з: "z", ѕ: "dz", и: "i", ј: "j", к: "k", л: "l", љ: "lj", м: "m",
    н: "n", њ: "nj", о: "o", п: "p", р: "r", с: "s", т: "t", ќ: "kj",
    у: "u", ф: "f", х: "h", ц: "c", ч: "ch", џ: "dj", ш: "sh",
  };
  return input
    .toLowerCase()
    .split("")
    .map((char) => cyrillic[char] ?? char)
    .join("")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
