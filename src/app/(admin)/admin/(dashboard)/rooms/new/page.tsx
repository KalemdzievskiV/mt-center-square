import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { RoomForm } from "@/components/admin/room-form";
import { createRoom } from "../../../actions";

export const dynamic = "force-dynamic";

export default async function NewRoomPage() {
  await requireSession();
  const settings = await getSettings();

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/rooms"
          className="text-sm text-ink-500 transition-colors hover:text-ink-900"
        >
          ← Apartments
        </Link>
        <h1 className="mt-3 text-2xl font-semibold">Add apartment</h1>
        <p className="mt-1 text-sm text-ink-500">
          Save first, then add photos on the next screen.
        </p>
      </div>

      <RoomForm
        action={createRoom}
        defaults={settings}
        submitLabel="Create apartment"
      />
    </div>
  );
}
