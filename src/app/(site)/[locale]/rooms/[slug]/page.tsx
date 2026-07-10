import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getRoomBySlug, getSettings } from "@/lib/data";
import { formatDenars, resolveRates } from "@/lib/pricing";
import { imageUrl } from "@/lib/image-url";
import { ImageGrid } from "@/components/site/lightbox";
import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const room = await getRoomBySlug(slug);
  if (!room) return {};
  return {
    title: locale === "mk" ? room.nameMk : room.nameEn,
    description: locale === "mk" ? room.descMk : room.descEn,
  };
}

export default async function RoomPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const [settings, room] = await Promise.all([getSettings(), getRoomBySlug(slug)]);
  if (!room) notFound();

  const name = locale === "mk" ? room.nameMk : room.nameEn;
  const description = locale === "mk" ? room.descMk : room.descEn;
  const rates = resolveRates(room, settings);
  const [cover, ...rest] = room.images;

  return (
    <>
      <section className="container-page pt-32 md:pt-40">
        <Reveal>
          <Link
            href={`/${locale}/rooms`}
            className="group inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink-900"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-500 ease-out-expo group-hover:-translate-x-1"
            >
              ←
            </span>
            {dict.rooms.backToRooms}
          </Link>
        </Reveal>

        <Reveal delay={0.05}>
          <h1 className="mt-8 font-display text-5xl font-semibold tracking-tight text-ink-900 text-balance-pretty md:text-6xl">
            {name}
          </h1>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
            <span>
              {dict.rooms.capacity}: {room.capacity}
            </span>
            {room.sizeM2 && (
              <span>
                {dict.rooms.size}: {room.sizeM2} m²
              </span>
            )}
          </div>
        </Reveal>
      </section>

      {cover && (
        <Reveal className="container-page mt-12" delay={0.15}>
          <div className="aspect-video overflow-hidden rounded-2xl bg-ink-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl(cover.filename)}
              alt={cover.alt || name}
              className="h-full w-full object-cover"
            />
          </div>
        </Reveal>
      )}

      <section className="container-page grid gap-16 py-20 md:py-28 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <Reveal>
            <p className="text-lg leading-relaxed whitespace-pre-line text-ink-700">
              {description}
            </p>
          </Reveal>

          {room.amenities.length > 0 && (
            <Reveal delay={0.1} className="mt-14">
              <h2 className="font-display text-2xl font-semibold text-ink-900">
                {dict.rooms.amenities}
              </h2>
              <ul className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                {room.amenities.map((key) => {
                  const label =
                    dict.amenities[key as keyof typeof dict.amenities] ?? key;
                  return (
                    <li
                      key={key}
                      className="flex items-center gap-3 text-ink-700"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                      />
                      {label}
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Reveal delay={0.05}>
            <div className="rounded-2xl border border-border-subtle bg-surface p-8">
              <h2 className="font-display text-2xl font-semibold text-ink-900">
                {dict.rates.title}
              </h2>
              <dl className="mt-6 space-y-4">
                {[
                  { label: dict.rates.fourHours, amount: rates.fourHours },
                  { label: dict.rates.overnight, amount: rates.overnight },
                  {
                    label: dict.rates.twentyFourHours,
                    amount: rates.twentyFourHours,
                  },
                ].map((tier) => (
                  <div
                    key={tier.label}
                    className="flex items-baseline justify-between border-b border-border-subtle pb-4 last:border-0 last:pb-0"
                  >
                    <dt className="text-sm text-muted">{tier.label}</dt>
                    <dd className="font-display text-2xl font-semibold text-ink-900 lining-nums tabular-nums">
                      {formatDenars(tier.amount, locale)}
                      <span className="ml-1.5 font-sans text-xs font-normal text-muted">
                        {dict.rates.currency}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
              <ButtonLink
                href={`/${locale}/contact`}
                className="mt-8 w-full"
                size="lg"
              >
                {dict.nav.bookNow}
              </ButtonLink>
              <p className="mt-5 text-xs leading-relaxed text-muted">
                {dict.rates.note}
              </p>
            </div>
          </Reveal>
        </aside>
      </section>

      {rest.length > 0 && (
        <section className="container-page pb-24 md:pb-32">
          <h2 className="mb-8 font-display text-3xl font-semibold text-ink-900">
            {dict.rooms.gallery}
          </h2>
          <ImageGrid
            dict={dict}
            images={rest.map((image) => ({
              filename: image.filename,
              alt: image.alt || name,
            }))}
          />
        </section>
      )}
    </>
  );
}
