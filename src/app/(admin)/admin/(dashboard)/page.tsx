import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getDefaultPriceTiers } from "@/lib/data";
import { requireSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  await requireSession();

  const [defaultTiers, roomCount, publishedCount, imageCount] =
    await Promise.all([
      getDefaultPriceTiers(),
      prisma.room.count(),
      prisma.room.count({ where: { published: true } }),
      prisma.roomImage.count(),
    ]);

  const stats = [
    { label: "Apartments", value: roomCount },
    { label: "Published", value: publishedCount },
    { label: "Photos", value: imageCount },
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
              Per number of guests. Applied to every apartment that does not set
              its own price for that guest count.
            </p>
          </div>
          <Link
            href="/admin/settings"
            className="text-sm text-ink-700 underline-offset-4 hover:underline"
          >
            Edit
          </Link>
        </div>

        {defaultTiers.length === 0 ? (
          <p className="mt-6 text-sm text-ink-500">
            No default prices set yet.{" "}
            <Link
              href="/admin/settings"
              className="text-ink-700 underline-offset-4 hover:underline"
            >
              Add them
            </Link>
            .
          </p>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[28rem] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-[0.16em] text-ink-400">
                  <th className="pb-3 font-medium">Guests</th>
                  <th className="pb-3 text-right font-medium">4 hours</th>
                  <th className="pb-3 text-right font-medium">Overnight</th>
                  <th className="pb-3 text-right font-medium">24 hours</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {defaultTiers.map((tier) => (
                  <tr key={tier.id} className="border-t border-ink-100">
                    <td className="py-2.5 font-medium">{tier.guests}</td>
                    <td className="py-2.5 text-right">
                      {tier.price4h.toLocaleString("mk-MK")}
                    </td>
                    <td className="py-2.5 text-right">
                      {tier.priceOvernight.toLocaleString("mk-MK")}
                    </td>
                    <td className="py-2.5 text-right">
                      {tier.price24h.toLocaleString("mk-MK")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
