import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { formatDenars, lowestRate } from "@/lib/pricing";
import { imageUrl } from "@/lib/image-url";
import type { DefaultPriceTier, RoomWithImages } from "@/lib/types";

export function RoomCard({
  room,
  defaults,
  locale,
  dict,
}: {
  room: RoomWithImages;
  defaults: DefaultPriceTier[];
  locale: Locale;
  dict: Dictionary;
}) {
  const cover = room.images[0];
  const name = locale === "mk" ? room.nameMk : room.nameEn;
  const description = locale === "mk" ? room.descMk : room.descEn;
  const from = lowestRate(room.capacity, room.priceTiers, defaults);

  return (
    <Link
      href={`/${locale}/rooms/${room.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface transition-all duration-500 ease-out-expo hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-ink-900/10"
    >
      <div className="relative aspect-4/3 overflow-hidden bg-ink-100">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl(cover.filename)}
            alt={cover.alt || name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-[1.1s] ease-out-expo group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-xs uppercase tracking-[0.24em] text-ink-400">
            MT Center Square
          </div>
        )}
        {/* Right-aligned: the supplied photos carry a logo watermark bottom-left. */}
        <div className="absolute right-4 bottom-4 rounded-full bg-ink-950/75 px-4 py-1.5 text-xs text-on-dark backdrop-blur-sm">
          {from === undefined
            ? dict.rates.unavailable
            : `${dict.rates.from} ${formatDenars(from, locale)} ${dict.rates.currency}`}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-7">
        <h3 className="font-display text-2xl font-semibold text-ink-900">
          {name}
        </h3>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
          {description}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-border-subtle pt-5 text-sm">
          <span className="text-muted">
            {room.capacity} {dict.rooms.person}
            {room.sizeM2 ? ` · ${room.sizeM2} m²` : ""}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-ink-900 transition-colors duration-300 group-hover:text-accent-strong">
            {dict.rooms.viewDetails}
            <span
              aria-hidden="true"
              className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1"
            >
              →
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
