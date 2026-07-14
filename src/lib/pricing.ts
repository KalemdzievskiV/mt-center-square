import type { Locale } from "@/i18n/config";
import { LOCALE_TAG } from "@/i18n/config";

export type RateCard = {
  fourHours: number;
  overnight: number;
  twentyFourHours: number;
};

/** A per-room price row for one exact guest count; a null duration inherits. */
export type RoomTier = {
  guests: number;
  price4h: number | null;
  priceOvernight: number | null;
  price24h: number | null;
};

/** A site-wide default price row for one exact guest count; all prices set. */
export type DefaultTier = {
  guests: number;
  price4h: number;
  priceOvernight: number;
  price24h: number;
};

/**
 * Resolve rates for one exact guest count. Each duration is resolved
 * independently: the room's override for that guest count wins, else the site
 * default tier for that same guest count. A duration with neither is omitted,
 * so callers render it as unavailable rather than as a stray zero.
 */
export function resolveRates(
  guests: number,
  roomTiers: RoomTier[],
  defaultTiers: DefaultTier[],
): Partial<RateCard> {
  const room = roomTiers.find((tier) => tier.guests === guests);
  const fallback = defaultTiers.find((tier) => tier.guests === guests);

  const fourHours = room?.price4h ?? fallback?.price4h;
  const overnight = room?.priceOvernight ?? fallback?.priceOvernight;
  const twentyFourHours = room?.price24h ?? fallback?.price24h;

  const out: Partial<RateCard> = {};
  if (fourHours !== undefined) out.fourHours = fourHours;
  if (overnight !== undefined) out.overnight = overnight;
  if (twentyFourHours !== undefined) out.twentyFourHours = twentyFourHours;
  return out;
}

/**
 * The guest counts a room can be priced for: its own tiers plus the site
 * defaults, capped at the room's capacity, sorted ascending.
 */
export function guestOptions(
  capacity: number,
  roomTiers: RoomTier[],
  defaultTiers: DefaultTier[],
): number[] {
  const guests = new Set<number>([
    ...roomTiers.map((tier) => tier.guests),
    ...defaultTiers.map((tier) => tier.guests),
  ]);
  return [...guests].filter((g) => g <= capacity).sort((a, b) => a - b);
}

/** Cheapest advertised rate across every guest count, for "from X" teasers. */
export function lowestRate(
  capacity: number,
  roomTiers: RoomTier[],
  defaultTiers: DefaultTier[],
): number | undefined {
  const amounts = guestOptions(capacity, roomTiers, defaultTiers).flatMap((g) =>
    Object.values(resolveRates(g, roomTiers, defaultTiers)),
  );
  return amounts.length ? Math.min(...amounts) : undefined;
}

/**
 * A single representative rate card built from the site defaults, for the
 * homepage overview: the cheapest price per duration across all default tiers
 * (i.e. a "starting from" card). Undefined when no defaults are configured.
 */
export function defaultRateCard(defaultTiers: DefaultTier[]): RateCard | undefined {
  if (defaultTiers.length === 0) return undefined;
  return {
    fourHours: Math.min(...defaultTiers.map((tier) => tier.price4h)),
    overnight: Math.min(...defaultTiers.map((tier) => tier.priceOvernight)),
    twentyFourHours: Math.min(...defaultTiers.map((tier) => tier.price24h)),
  };
}

export function formatDenars(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(LOCALE_TAG[locale], {
    maximumFractionDigits: 0,
  }).format(amount);
}
