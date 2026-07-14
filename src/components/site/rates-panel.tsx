"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { formatDenars, type RateCard } from "@/lib/pricing";
import { ButtonLink } from "@/components/ui/button";

/**
 * The pricing card on a room page. When more than one guest count is priced,
 * a pill selector switches the rate table; otherwise it shows the single tier.
 * `ratesByGuests` is precomputed on the server, keyed by guest count.
 */
export function RatesPanel({
  guestOptions,
  ratesByGuests,
  defaultGuests,
  locale,
  dict,
  bookHref,
}: {
  guestOptions: number[];
  ratesByGuests: Record<number, Partial<RateCard>>;
  defaultGuests: number;
  locale: Locale;
  dict: Dictionary;
  bookHref: string;
}) {
  const [guests, setGuests] = useState(defaultGuests);
  const rates: Partial<RateCard> = ratesByGuests[guests] ?? {};

  const rows = [
    { label: dict.rates.fourHours, amount: rates.fourHours },
    { label: dict.rates.overnight, amount: rates.overnight },
    { label: dict.rates.twentyFourHours, amount: rates.twentyFourHours },
  ];

  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-8">
      <h2 className="font-display text-2xl font-semibold text-ink-900">
        {dict.rates.title}
      </h2>

      {guestOptions.length === 0 ? (
        <p className="mt-6 text-sm text-muted">{dict.rates.unavailable}</p>
      ) : (
        <>
          {guestOptions.length > 1 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {guestOptions.map((count) => {
                const active = count === guests;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setGuests(count)}
                    aria-pressed={active}
                    className={
                      active
                        ? "rounded-full bg-ink-900 px-4 py-1.5 text-sm font-medium text-on-dark transition-colors"
                        : "rounded-full border border-border-subtle px-4 py-1.5 text-sm text-ink-700 transition-colors hover:border-ink-400"
                    }
                  >
                    {count} {dict.rooms.person}
                  </button>
                );
              })}
            </div>
          )}

          <dl className="mt-6 space-y-4">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between border-b border-border-subtle pb-4 last:border-0 last:pb-0"
              >
                <dt className="text-sm text-muted">{row.label}</dt>
                <dd className="font-display text-2xl font-semibold text-ink-900 lining-nums tabular-nums">
                  {row.amount === undefined ? (
                    "—"
                  ) : (
                    <>
                      {formatDenars(row.amount, locale)}
                      <span className="ml-1.5 font-sans text-xs font-normal text-muted">
                        {dict.rates.currency}
                      </span>
                    </>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}

      <ButtonLink href={bookHref} className="mt-8 w-full" size="lg">
        {dict.nav.bookNow}
      </ButtonLink>
      <p className="mt-5 text-xs leading-relaxed text-muted">
        {dict.rates.note}
      </p>
    </div>
  );
}
