export const LOCALES = ["mk", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "mk";

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export const LOCALE_LABEL: Record<Locale, string> = {
  mk: "МК",
  en: "EN",
};

/** `lang` attribute + Intl tag for each locale. */
export const LOCALE_TAG: Record<Locale, string> = {
  mk: "mk-MK",
  en: "en-GB",
};
