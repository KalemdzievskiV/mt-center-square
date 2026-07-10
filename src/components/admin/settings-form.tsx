"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updateSettings } from "@/app/(admin)/admin/actions";
import { emptyFormState, keep } from "@/lib/form-state";
import type { Settings } from "@/lib/types";
import { Field, Input, Textarea, Panel } from "./fields";
import { Button } from "@/components/ui/button";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" disabled={pending}>
      {pending ? "Saving…" : "Save settings"}
    </Button>
  );
}

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="mt-1.5 block text-xs text-red-600">{message}</span>;
}

export function SettingsForm({ settings }: { settings: Settings }) {
  const [state, formAction] = useActionState(updateSettings, emptyFormState);
  const errors = state.errors;
  const v = state.values;

  return (
    <form action={formAction} className="space-y-6">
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

      <Panel
        title="Default rates"
        description="Used by every apartment that does not override the price. In Macedonian denars."
      >
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="4 hours">
            <Input
              name="defaultPrice4h"
              type="number"
              min={0}
              defaultValue={keep(v, "defaultPrice4h", settings.defaultPrice4h)}
              required
            />
            <ErrorText message={errors.defaultPrice4h} />
          </Field>
          <Field label="Overnight">
            <Input
              name="defaultPriceOvernight"
              type="number"
              min={0}
              defaultValue={keep(v, "defaultPriceOvernight", settings.defaultPriceOvernight)}
              required
            />
            <ErrorText message={errors.defaultPriceOvernight} />
          </Field>
          <Field label="24 hours">
            <Input
              name="defaultPrice24h"
              type="number"
              min={0}
              defaultValue={keep(v, "defaultPrice24h", settings.defaultPrice24h)}
              required
            />
            <ErrorText message={errors.defaultPrice24h} />
          </Field>
        </div>
      </Panel>

      <Panel title="Homepage">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Headline (Macedonian)">
            <Input name="heroTitleMk" defaultValue={keep(v, "heroTitleMk", settings.heroTitleMk)} />
            <ErrorText message={errors.heroTitleMk} />
          </Field>
          <Field label="Headline (English)">
            <Input name="heroTitleEn" defaultValue={keep(v, "heroTitleEn", settings.heroTitleEn)} />
            <ErrorText message={errors.heroTitleEn} />
          </Field>
          <Field label="Subheading (Macedonian)">
            <Input name="heroSubMk" defaultValue={keep(v, "heroSubMk", settings.heroSubMk)} />
            <ErrorText message={errors.heroSubMk} />
          </Field>
          <Field label="Subheading (English)">
            <Input name="heroSubEn" defaultValue={keep(v, "heroSubEn", settings.heroSubEn)} />
            <ErrorText message={errors.heroSubEn} />
          </Field>
          <Field
            label="About (Macedonian)"
            hint="Optional. Shown as a large quote under the hero."
          >
            <Textarea name="aboutMk" rows={4} defaultValue={keep(v, "aboutMk", settings.aboutMk)} />
            <ErrorText message={errors.aboutMk} />
          </Field>
          <Field label="About (English)" hint="Optional.">
            <Textarea name="aboutEn" rows={4} defaultValue={keep(v, "aboutEn", settings.aboutEn)} />
            <ErrorText message={errors.aboutEn} />
          </Field>
        </div>
      </Panel>

      <Panel title="Contact">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Phone">
            <Input name="phone" defaultValue={keep(v, "phone", settings.phone)} placeholder="+389 …" />
            <ErrorText message={errors.phone} />
          </Field>
          <Field label="Email">
            <Input name="email" type="email" defaultValue={keep(v, "email", settings.email)} />
            <ErrorText message={errors.email} />
          </Field>
          <Field label="Address (Macedonian)">
            <Input name="addressMk" defaultValue={keep(v, "addressMk", settings.addressMk)} />
            <ErrorText message={errors.addressMk} />
          </Field>
          <Field label="Address (English)">
            <Input name="addressEn" defaultValue={keep(v, "addressEn", settings.addressEn)} />
            <ErrorText message={errors.addressEn} />
          </Field>
          <Field label="Check-in">
            <Input name="checkIn" defaultValue={keep(v, "checkIn", settings.checkIn)} />
            <ErrorText message={errors.checkIn} />
          </Field>
          <Field label="Check-out">
            <Input name="checkOut" defaultValue={keep(v, "checkOut", settings.checkOut)} />
            <ErrorText message={errors.checkOut} />
          </Field>
        </div>
      </Panel>

      <Panel title="Links">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Facebook URL">
            <Input name="facebookUrl" defaultValue={keep(v, "facebookUrl", settings.facebookUrl)} />
            <ErrorText message={errors.facebookUrl} />
          </Field>
          <Field label="Instagram URL">
            <Input name="instagramUrl" defaultValue={keep(v, "instagramUrl", settings.instagramUrl)} />
            <ErrorText message={errors.instagramUrl} />
          </Field>
          <Field
            label="Google Maps embed URL"
            hint="Maps → Share → Embed a map → copy the src=… value only."
            className="md:col-span-2"
          >
            <Input name="mapEmbedUrl" defaultValue={keep(v, "mapEmbedUrl", settings.mapEmbedUrl)} />
            <ErrorText message={errors.mapEmbedUrl} />
          </Field>
        </div>
      </Panel>

      <SaveButton />
    </form>
  );
}
