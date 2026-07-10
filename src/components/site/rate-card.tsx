import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { formatDenars, type RateCard as Rates } from "@/lib/pricing";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/cn";

export function RateCards({
  rates,
  dict,
  locale,
  className,
}: {
  rates: Rates;
  dict: Dictionary;
  locale: Locale;
  className?: string;
}) {
  const tiers = [
    { label: dict.rates.fourHours, amount: rates.fourHours },
    { label: dict.rates.overnight, amount: rates.overnight, featured: true },
    { label: dict.rates.twentyFourHours, amount: rates.twentyFourHours },
  ];

  return (
    <div className={cn("grid gap-5 sm:grid-cols-3", className)}>
      {tiers.map((tier, i) => (
        <Reveal key={tier.label} delay={i * 0.1}>
          <div
            className={cn(
              "group relative h-full overflow-hidden rounded-2xl border p-8 transition-all duration-500 ease-out-expo",
              "hover:-translate-y-1 hover:shadow-xl hover:shadow-ink-900/5",
              tier.featured
                ? "border-ink-900 bg-ink-900 text-on-dark"
                : "border-border-subtle bg-surface",
            )}
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-current transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
            />
            <p
              className={cn(
                "text-xs font-medium uppercase tracking-[0.28em]",
                tier.featured ? "text-ink-300" : "text-muted",
              )}
            >
              {tier.label}
            </p>
            {/* Cormorant defaults to old-style figures, which read poorly as prices. */}
            <p
              className={cn(
                "mt-6 font-display text-5xl font-semibold tracking-tight lining-nums tabular-nums",
                tier.featured ? "text-on-dark" : "text-ink-900",
              )}
            >
              {formatDenars(tier.amount, locale)}
              <span
                className={cn(
                  "ml-2 align-middle font-sans text-sm font-normal tracking-normal",
                  tier.featured ? "text-ink-300" : "text-muted",
                )}
              >
                {dict.rates.currency}
              </span>
            </p>
            <p
              className={cn(
                "mt-2 text-sm",
                tier.featured ? "text-ink-300" : "text-muted",
              )}
            >
              {dict.rates.perStay}
            </p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
