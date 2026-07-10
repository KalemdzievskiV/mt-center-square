"use client";

import { deleteRoom } from "@/app/(admin)/admin/actions";

export function DeleteRoomButton({
  roomId,
  roomName,
}: {
  roomId: string;
  roomName: string;
}) {
  return (
    <form
      action={deleteRoom}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          `Delete “${roomName}”?\n\nThis also permanently deletes its photos. This cannot be undone.`,
        );
        if (!confirmed) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={roomId} />
      <button
        type="submit"
        className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-700 transition-colors hover:bg-red-50"
      >
        Delete apartment
      </button>
    </form>
  );
}
