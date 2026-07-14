import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPublishedRooms, getSettings, getDefaultPriceTiers } from "@/lib/data";
import { defaultRateCard } from "@/lib/pricing";
import { imageUrl } from "@/lib/image-url";
import { Hero } from "@/components/site/hero";
import { RateCards } from "@/components/site/rate-card";
import { RoomCard } from "@/components/site/room-card";
import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/site/section-heading";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const [settings, rooms, defaultTiers] = await Promise.all([
    getSettings(),
    getPublishedRooms(),
    getDefaultPriceTiers(),
  ]);

  // An explicitly chosen hero wins; otherwise fall back to the first cover photo
  // so a freshly seeded site still looks intentional.
  const fallbackHero =
    rooms.flatMap((room) => room.images).find((image) => image.isCover) ??
    rooms.flatMap((room) => room.images)[0];
  const heroFilename = settings.heroImage || fallbackHero?.filename || null;

  const title = locale === "mk" ? settings.heroTitleMk : settings.heroTitleEn;
  const subtitle = locale === "mk" ? settings.heroSubMk : settings.heroSubEn;
  const about = locale === "mk" ? settings.aboutMk : settings.aboutEn;

  const defaultRates = defaultRateCard(defaultTiers);

  return (
    <>
      <Hero
        locale={locale}
        dict={dict}
        title={title}
        subtitle={subtitle}
        imageUrl={heroFilename ? imageUrl(heroFilename) : null}
      />

      {about && (
        <section className="container-page py-24 md:py-32">
          <Reveal>
            <p className="mx-auto max-w-3xl text-center font-display text-2xl leading-relaxed text-ink-700 text-balance-pretty md:text-3xl">
              {about}
            </p>
          </Reveal>
        </section>
      )}

      {defaultRates && (
        <section className="border-y border-border-subtle bg-paper-dim py-24 md:py-32">
          <div className="container-page">
            <SectionHeading
              title={dict.rates.title}
              subtitle={dict.rates.subtitle}
            />
            <RateCards
              rates={defaultRates}
              dict={dict}
              locale={locale}
              className="mt-14"
            />
            <Reveal delay={0.3}>
              <p className="mt-10 text-center text-sm text-muted">
                {dict.rates.note}
              </p>
            </Reveal>
          </div>
        </section>
      )}

      <section className="container-page py-24 md:py-32">
        <SectionHeading
          title={dict.rooms.title}
          subtitle={dict.rooms.subtitle}
        />

        {rooms.length === 0 ? (
          <p className="mt-14 text-center text-muted">{dict.rooms.noRooms}</p>
        ) : (
          <div className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {rooms.slice(0, 3).map((room, i) => (
              <Reveal key={room.id} delay={i * 0.1}>
                <RoomCard
                  room={room}
                  defaults={defaultTiers}
                  locale={locale}
                  dict={dict}
                />
              </Reveal>
            ))}
          </div>
        )}

        {rooms.length > 3 && (
          <Reveal className="mt-14 flex justify-center" delay={0.2}>
            <ButtonLink href={`/${locale}/rooms`} variant="primary" size="lg">
              {dict.rooms.title}
            </ButtonLink>
          </Reveal>
        )}
      </section>
    </>
  );
}
