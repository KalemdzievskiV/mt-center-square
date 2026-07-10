import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/data";
import { requireSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  await requireSession();

  const [settings, roomCount, publishedCount, imageCount] = await Promise.all([
    getSettings(),
    prisma.room.count(),
    prisma.room.count({ where: { published: true } }),
    prisma.roomImage.count(),
  ]);

  const stats = [
    { label: "Apartments", value: roomCount },
    { label: "Published", value: publishedCount },
    { label: "Photos", value: imageCount },
  ];

  const rates = [
    { label: "4 hours", value: settings.defaultPrice4h },
    { label: "Overnight", value: settings.defaultPriceOvernight },
    { label: "24 hours", value: settings.defaultPrice24h },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="mt-1 text-sm text-ink-500">
          Manage apartments, photos and pricing.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-ink-200 bg-white p-6"
          >
            <p className="text-xs uppercase tracking-[0.16em] text-ink-400">
              {stat.label}
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-ink-200 bg-white p-6 md:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Default rates</h2>
            <p className="mt-1 text-sm text-ink-500">
              Applied to every apartment that does not set its own price.
            </p>
          </div>
          <Link
            href="/admin/settings"
            className="text-sm text-ink-700 underline-offset-4 hover:underline"
          >
            Edit
          </Link>
        </div>

        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          {rates.map((rate) => (
            <div key={rate.label} className="rounded-lg bg-ink-50 p-5">
              <dt className="text-xs uppercase tracking-[0.16em] text-ink-400">
                {rate.label}
              </dt>
              <dd className="mt-1.5 text-2xl font-semibold tabular-nums">
                {rate.value.toLocaleString("mk-MK")}{" "}
                <span className="text-sm font-normal text-ink-400">MKD</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/rooms/new"
          className="rounded-lg bg-ink-900 px-5 py-2.5 text-sm text-white transition-colors hover:bg-ink-800"
        >
          Add apartment
        </Link>
        <Link
          href="/admin/rooms"
          className="rounded-lg border border-ink-200 px-5 py-2.5 text-sm transition-colors hover:bg-white"
        >
          Manage apartments
        </Link>
      </div>
    </div>
  );
}
