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
import type { DefaultPriceTier, RoomWithImages } from "@/lib/types";
import { Field, Input, Textarea, Checkbox, Panel } from "./fields";
import { PriceTierRows } from "./price-tier-rows";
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
  defaultTiers,
  submitLabel,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  room?: RoomWithImages;
  defaultTiers: DefaultPriceTier[];
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, emptyFormState);
  const [slug, setSlug] = useState(room?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(room));

  const errors = state.errors;
  const v = state.values;

  const defaultsByGuests = Object.fromEntries(
    defaultTiers.map((tier) => [
      tier.guests,
      {
        price4h: tier.price4h,
        priceOvernight: tier.priceOvernight,
        price24h: tier.price24h,
      },
    ]),
  );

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
        description="Set prices per number of guests, in Macedonian denars. Leave a price blank to inherit the site default for that guest count (shown as the placeholder). Guest counts you don't list here fall back to the site defaults."
      >
        <PriceTierRows
          initial={room?.priceTiers ?? []}
          defaultsByGuests={defaultsByGuests}
          required={false}
          errorMessage={errors.priceTiers ?? errors.form}
        />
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
