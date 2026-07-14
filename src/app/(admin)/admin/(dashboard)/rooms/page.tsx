import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { getAllRoomsForAdmin, getDefaultPriceTiers } from "@/lib/data";
import { imageUrl } from "@/lib/image-url";
import { lowestRate } from "@/lib/pricing";
import { toggleRoomPublished } from "../../actions";

export const dynamic = "force-dynamic";

export default async function AdminRoomsPage() {
  await requireSession();
  const [rooms, defaultTiers] = await Promise.all([
    getAllRoomsForAdmin(),
    getDefaultPriceTiers(),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Apartments</h1>
          <p className="mt-1 text-sm text-ink-500">
            {rooms.length} total. Drag-free ordering via the “Order” field.
          </p>
        </div>
        <Link
          href="/admin/rooms/new"
          className="rounded-lg bg-ink-900 px-5 py-2.5 text-sm text-white transition-colors hover:bg-ink-800"
        >
          Add apartment
        </Link>
      </div>

      {rooms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-ink-300 bg-white p-16 text-center">
          <p className="text-ink-500">No apartments yet.</p>
          <Link
            href="/admin/rooms/new"
            className="mt-4 inline-block text-sm text-ink-700 underline-offset-4 hover:underline"
          >
            Add the first one
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {rooms.map((room) => {
            const cover = room.images[0];
            const from = lowestRate(room.capacity, room.priceTiers, defaultTiers);
            return (
              <li
                key={room.id}
                className="flex flex-wrap items-center gap-5 rounded-xl border border-ink-200 bg-white p-4"
              >
                <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-ink-100">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageUrl(cover.filename)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-[0.6rem] uppercase tracking-wider text-ink-400">
                      No photo
                    </div>
                  )}
                </div>

                <div className="min-w-48 flex-1">
                  <div className="flex items-center gap-2.5">
                    <p className="font-medium">{room.nameEn}</p>
                    <span
                      className={
                        room.published
                          ? "rounded-full bg-green-100 px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-wider text-green-800"
                          : "rounded-full bg-ink-100 px-2 py-0.5 text-[0.65rem] font-medium uppercase tracking-wider text-ink-500"
                      }
                    >
                      {room.published ? "Live" : "Hidden"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-ink-500">{room.nameMk}</p>
                  <p className="mt-1 text-xs text-ink-400">
                    /{room.slug} · order {room.sortOrder} · {room.images.length}{" "}
                    photo(s)
                  </p>
                </div>

                <div className="text-right text-sm text-ink-600">
                  <p className="tabular-nums">
                    {from === undefined
                      ? "No price"
                      : `from ${from.toLocaleString("mk-MK")} MKD`}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-400">
                    {room.priceTiers.length === 0
                      ? "site defaults"
                      : `${room.priceTiers.length} custom tier(s)`}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <form action={toggleRoomPublished}>
                    <input type="hidden" name="id" value={room.id} />
                    <button
                      type="submit"
                      className="rounded-lg border border-ink-200 px-3 py-2 text-sm transition-colors hover:bg-ink-50"
                    >
                      {room.published ? "Hide" : "Publish"}
                    </button>
                  </form>
                  <Link
                    href={`/admin/rooms/${room.id}`}
                    className="rounded-lg bg-ink-900 px-4 py-2 text-sm text-white transition-colors hover:bg-ink-800"
                  >
                    Edit
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
