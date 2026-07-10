import type { Locale } from "@/i18n/config";
import { LOCALE_TAG } from "@/i18n/config";

export type RateCard = {
  fourHours: number;
  overnight: number;
  twentyFourHours: number;
};

type RoomRates = {
  price4h: number | null;
  priceOvernight: number | null;
  price24h: number | null;
};

type DefaultRates = {
  defaultPrice4h: number;
  defaultPriceOvernight: number;
  defaultPrice24h: number;
};

/**
 * A room may override any tier; a null override inherits the site default.
 * Overriding one tier must not silently reset the others, so each is resolved
 * independently.
 */
export function resolveRates(room: RoomRates, defaults: DefaultRates): RateCard {
  return {
    fourHours: room.price4h ?? defaults.defaultPrice4h,
    overnight: room.priceOvernight ?? defaults.defaultPriceOvernight,
    twentyFourHours: room.price24h ?? defaults.defaultPrice24h,
  };
}

/** Lowest advertised rate for a room, used for "from X MKD" teasers. */
export function lowestRate(rates: RateCard): number {
  return Math.min(rates.fourHours, rates.overnight, rates.twentyFourHours);
}

export function formatDenars(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(LOCALE_TAG[locale], {
    maximumFractionDigits: 0,
  }).format(amount);
}
