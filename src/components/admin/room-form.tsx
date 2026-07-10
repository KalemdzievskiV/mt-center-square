"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { AMENITY_KEYS, getDictionary } from "@/i18n/dictionaries";
import { slugify } from "@/lib/validation";
import {
  emptyFormState,
  keep,
  keptFlag,
  keptInList,
  type FormState,
} from "@/lib/form-state";
import type { RateDefaults, RoomWithImages } from "@/lib/types";
import { Field, Input, Textarea, Checkbox, Panel } from "./fields";
import { Button } from "@/components/ui/button";

const en = getDictionary("en");

function SaveButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" disabled={pending}>
      {pending ? "Saving…" : label}
    </Button>
  );
}

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="mt-1.5 block text-xs text-red-600">{message}</span>;
}

export function RoomForm({
  action,
  room,
  defaults,
  submitLabel,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  room?: RoomWithImages;
  defaults: RateDefaults;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, emptyFormState);
  const [slug, setSlug] = useState(room?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(room));

  const errors = state.errors;
  const v = state.values;

  return (
    <form action={formAction} className="space-y-6">
      {room && <input type="hidden" name="id" value={room.id} />}

      {state.message && (
        <p
          role="status"
          className={
            state.ok
              ? "rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800"
              : "rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
          }
        >
          {state.message}
        </p>
      )}

      <Panel title="Names" description="Shown on the public site in each language.">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Name (Macedonian)">
            <Input
              name="nameMk"
              defaultValue={keep(v, "nameMk", room?.nameMk)}
              required
              onChange={(event) => {
                if (!slugTouched) setSlug(slugify(event.target.value));
              }}
            />
            <ErrorText message={errors.nameMk} />
          </Field>
          <Field label="Name (English)">
            <Input
              name="nameEn"
              defaultValue={keep(v, "nameEn", room?.nameEn)}
              required
            />
            <ErrorText message={errors.nameEn} />
          </Field>
        </div>

        <Field
          label="URL slug"
          hint="Appears in the address bar, e.g. /en/rooms/deluxe-apartment"
          className="mt-5"
        >
          <Input
            name="slug"
            value={slug}
            required
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value);
            }}
          />
          <ErrorText message={errors.slug} />
        </Field>
      </Panel>

      <Panel title="Description">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Description (Macedonian)">
            <Textarea
              name="descMk"
              rows={6}
              defaultValue={keep(v, "descMk", room?.descMk)}
            />
            <ErrorText message={errors.descMk} />
          </Field>
          <Field label="Description (English)">
            <Textarea
              name="descEn"
              rows={6}
              defaultValue={keep(v, "descEn", room?.descEn)}
            />
            <ErrorText message={errors.descEn} />
          </Field>
        </div>
      </Panel>

      <Panel title="Details">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Capacity (guests)">
            <Input
              name="capacity"
              type="number"
              min={1}
              max={30}
              defaultValue={keep(v, "capacity", room?.capacity ?? 2)}
              required
            />
            <ErrorText message={errors.capacity} />
          </Field>
          <Field label="Size (m²)" hint="Optional">
            <Input
              name="sizeM2"
              type="number"
              min={1}
              defaultValue={keep(v, "sizeM2", room?.sizeM2)}
            />
            <ErrorText message={errors.sizeM2} />
          </Field>
          <Field label="Order" hint="Lower numbers appear first">
            <Input
              name="sortOrder"
              type="number"
              min={0}
              defaultValue={keep(v, "sortOrder", room?.sortOrder ?? 0)}
            />
            <ErrorText message={errors.sortOrder} />
          </Field>
        </div>

        <fieldset className="mt-7">
          <legend className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-ink-500">
            Amenities
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
            {AMENITY_KEYS.map((key) => (
              <Checkbox
                key={key}
                name="amenities"
                value={key}
                label={en.amenities[key]}
                defaultChecked={keptInList(
                  v,
                  "amenities",
                  key,
                  room?.amenities.includes(key) ?? false,
                )}
              />
            ))}
          </div>
        </fieldset>

        <div className="mt-7 border-t border-ink-200 pt-6">
          <Checkbox
            name="published"
            label="Published (visible on the public site)"
            defaultChecked={keptFlag(v, "published", room?.published ?? true)}
          />
        </div>
      </Panel>

      <Panel
        title="Pricing"
        description="Leave a field empty to use the site default shown beneath it."
      >
        <div className="grid gap-5 sm:grid-cols-3">
          <Field
            label="4 hours (MKD)"
            hint={`Default: ${defaults.defaultPrice4h}`}
          >
            <Input
              name="price4h"
              type="number"
              min={0}
              placeholder={String(defaults.defaultPrice4h)}
              defaultValue={keep(v, "price4h", room?.price4h)}
            />
            <ErrorText message={errors.price4h} />
          </Field>
          <Field
            label="Overnight (MKD)"
            hint={`Default: ${defaults.defaultPriceOvernight}`}
          >
            <Input
              name="priceOvernight"
              type="number"
              min={0}
              placeholder={String(defaults.defaultPriceOvernight)}
              defaultValue={keep(v, "priceOvernight", room?.priceOvernight)}
            />
            <ErrorText message={errors.priceOvernight} />
          </Field>
          <Field
            label="24 hours (MKD)"
            hint={`Default: ${defaults.defaultPrice24h}`}
          >
            <Input
              name="price24h"
              type="number"
              min={0}
              placeholder={String(defaults.defaultPrice24h)}
              defaultValue={keep(v, "price24h", room?.price24h)}
            />
            <ErrorText message={errors.price24h} />
          </Field>
        </div>
      </Panel>

      <div className="flex items-center gap-3">
        <SaveButton label={submitLabel} />
        <Link
          href="/admin/rooms"
          className="text-sm text-ink-500 transition-colors hover:text-ink-900"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
