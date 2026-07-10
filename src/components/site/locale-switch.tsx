"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_LABEL, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

/** Swap the leading locale segment while preserving the rest of the path. */
function pathForLocale(pathname: string, locale: Locale) {
  const segments = pathname.split("/");
  segments[1] = locale;
  return segments.join("/") || `/${locale}`;
}

export function LocaleSwitch({
  current,
  label,
  className,
}: {
  current: Locale;
  label: string;
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <div
      className={cn("flex items-center rounded-full p-0.5", className)}
      role="group"
      aria-label={label}
    >
      {LOCALES.map((locale) => {
        const active = locale === current;
        return (
          <Link
            key={locale}
            href={pathForLocale(pathname, locale)}
            hrefLang={locale}
            aria-current={active ? "true" : undefined}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold tracking-widest transition-colors duration-300",
              active
                ? "bg-current/15 text-current"
                : "text-current/55 hover:text-current",
            )}
          >
            {LOCALE_LABEL[locale]}
          </Link>
        );
      })}
    </div>
  );
}
