import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { getRoomByIdForAdmin, getDefaultPriceTiers } from "@/lib/data";
import { RoomForm } from "@/components/admin/room-form";
import { ImageManager } from "@/components/admin/image-manager";
import { DeleteRoomButton } from "@/components/admin/delete-room-button";
import { updateRoom } from "../../../actions";

export const dynamic = "force-dynamic";

export default async function EditRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireSession();
  const { id } = await params;

  const [room, defaultTiers] = await Promise.all([
    getRoomByIdForAdmin(id),
    getDefaultPriceTiers(),
  ]);
  if (!room) notFound();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/admin/rooms"
            className="text-sm text-ink-500 transition-colors hover:text-ink-900"
          >
            ← Apartments
          </Link>
          <h1 className="mt-3 text-2xl font-semibold">{room.nameEn}</h1>
          <p className="mt-1 text-sm text-ink-500">
            <Link
              href={`/mk/rooms/${room.slug}`}
              target="_blank"
              className="underline-offset-4 hover:underline"
            >
              /mk/rooms/{room.slug} ↗
            </Link>
          </p>
        </div>
        <DeleteRoomButton roomId={room.id} roomName={room.nameEn} />
      </div>

      <ImageManager roomId={room.id} images={room.images} />

      <RoomForm
        action={updateRoom}
        room={room}
        defaultTiers={defaultTiers}
        submitLabel="Save changes"
      />
    </div>
  );
}
