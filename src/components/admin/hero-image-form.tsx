"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { uploadHeroImage, removeHeroImage } from "@/app/(admin)/admin/actions";
import { emptyFormState } from "@/lib/form-state";
import { imageUrl } from "@/lib/image-url";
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

export function HeroImageForm({ heroImage }: { heroImage: string }) {
  const [state, formAction] = useActionState(uploadHeroImage, emptyFormState);

  return (
    <Panel
      title="Homepage hero photo"
      description="The full-width photo behind the headline. If none is set, the first apartment's cover photo is used."
    >
      {heroImage && (
        <div className="mb-6 overflow-hidden rounded-lg border border-ink-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl(heroImage)}
            alt="Current homepage hero"
            className="aspect-video w-full object-cover"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <form action={formAction} className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            name="heroImage"
            accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
            required
            className="block w-full max-w-sm text-sm text-ink-600 file:mr-3 file:rounded-lg file:border-0 file:bg-ink-100 file:px-4 file:py-2 file:text-sm file:text-ink-800 hover:file:bg-ink-200"
          />
          <UploadButton />
        </form>

        {heroImage && (
          <form action={removeHeroImage}>
            <button
              type="submit"
              className="rounded-full border border-ink-200 px-5 py-3 text-sm text-ink-700 transition-colors hover:bg-ink-50"
            >
              Remove
            </button>
          </form>
        )}
      </div>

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

      <p className="mt-4 text-xs text-ink-400">
        Use a wide, high-resolution photo — it is displayed full-screen, so
        anything under about 1600px wide will look soft.
      </p>
    </Panel>
  );
}
