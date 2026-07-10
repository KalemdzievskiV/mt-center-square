"use client";

import { useActionState, useRef } from "react";
import { useFormStatus } from "react-dom";
import { imageUrl } from "@/lib/image-url";
import { emptyFormState } from "@/lib/form-state";
import type { RoomImage } from "@/lib/types";
import {
  uploadRoomImages,
  deleteRoomImage,
  setCoverImage,
  moveRoomImage,
} from "@/app/(admin)/admin/actions";
import { Panel } from "./fields";
import { Button } from "@/components/ui/button";

function UploadButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" disabled={pending}>
      {pending ? "Uploading…" : "Upload"}
    </Button>
  );
}

/** Small icon-ish action inside an image tile. */
function TileAction({
  children,
  title,
  ...rest
}: React.ComponentProps<"button">) {
  return (
    <button
      type="submit"
      title={title}
      className="rounded-md bg-ink-950/70 px-2 py-1 text-xs text-white backdrop-blur-sm transition-colors hover:bg-ink-950 disabled:opacity-40"
      {...rest}
    >
      {children}
    </button>
  );
}

export function ImageManager({
  roomId,
  images,
}: {
  roomId: string;
  images: RoomImage[];
}) {
  const [state, formAction] = useActionState(uploadRoomImages, emptyFormState);
  const inputRef = useRef<HTMLInputElement>(null);

  // Cover-first is the display order everywhere else; here the owner needs to
  // see and change the true sortOrder, so sort by it directly.
  const ordered = [...images].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <Panel
      title="Photos"
      description="The cover photo is used on cards and as the homepage hero. JPEG, PNG, WebP or HEIC, up to 12 MB each."
    >
      <form action={formAction} className="flex flex-wrap items-center gap-3">
        <input type="hidden" name="roomId" value={roomId} />
        <input
          ref={inputRef}
          type="file"
          name="images"
          accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
          multiple
          required
          className="block w-full max-w-sm text-sm text-ink-600 file:mr-3 file:rounded-lg file:border-0 file:bg-ink-100 file:px-4 file:py-2 file:text-sm file:text-ink-800 hover:file:bg-ink-200"
        />
        <UploadButton />
      </form>

      {state.message && (
        <p
          role="status"
          className={
            state.ok
              ? "mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800"
              : "mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
          }
        >
          {state.message}
        </p>
      )}

      {ordered.length === 0 ? (
        <p className="mt-8 rounded-lg border border-dashed border-ink-300 p-10 text-center text-sm text-ink-500">
          No photos yet.
        </p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ordered.map((image, index) => (
            <li
              key={image.id}
              className="group relative aspect-4/3 overflow-hidden rounded-lg border border-ink-200 bg-ink-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl(image.filename)}
                alt={image.alt}
                className="h-full w-full object-cover"
              />

              {image.isCover && (
                <span className="absolute top-2 left-2 rounded-md bg-ink-900 px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-white">
                  Cover
                </span>
              )}

              <div className="absolute inset-x-2 bottom-2 flex flex-wrap items-center gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
                <form action={moveRoomImage}>
                  <input type="hidden" name="imageId" value={image.id} />
                  <input type="hidden" name="direction" value="up" />
                  <TileAction title="Move earlier" disabled={index === 0}>
                    ←
                  </TileAction>
                </form>

                <form action={moveRoomImage}>
                  <input type="hidden" name="imageId" value={image.id} />
                  <input type="hidden" name="direction" value="down" />
                  <TileAction
                    title="Move later"
                    disabled={index === ordered.length - 1}
                  >
                    →
                  </TileAction>
                </form>

                {!image.isCover && (
                  <form action={setCoverImage}>
                    <input type="hidden" name="imageId" value={image.id} />
                    <TileAction title="Make cover photo">Cover</TileAction>
                  </form>
                )}

                <form action={deleteRoomImage} className="ml-auto">
                  <input type="hidden" name="imageId" value={image.id} />
                  <TileAction title="Delete photo">Delete</TileAction>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
