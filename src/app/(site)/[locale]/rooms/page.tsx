import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPublishedRooms, getDefaultPriceTiers } from "@/lib/data";
import { RoomCard } from "@/components/site/room-card";
import { Reveal } from "@/components/ui/reveal";
import { PageHeader } from "@/components/site/page-header";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).rooms.title };
}

export default async function RoomsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const [defaultTiers, rooms] = await Promise.all([
    getDefaultPriceTiers(),
    getPublishedRooms(),
  ]);

  return (
    <>
      <PageHeader title={dict.rooms.title} subtitle={dict.rooms.subtitle} />

      <section className="container-page pb-24 md:pb-32">
        {rooms.length === 0 ? (
          <p className="py-20 text-center text-muted">{dict.rooms.noRooms}</p>
        ) : (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room, i) => (
              <Reveal key={room.id} delay={(i % 3) * 0.1}>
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
      </section>
    </>
  );
}
