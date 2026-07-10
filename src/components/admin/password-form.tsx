"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { changePassword } from "@/app/(admin)/admin/actions";
import { emptyFormState } from "@/lib/form-state";
import { Field, Input, Panel } from "./fields";
import { Button } from "@/components/ui/button";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" disabled={pending}>
      {pending ? "Updating…" : "Change password"}
    </Button>
  );
}

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="mt-1.5 block text-xs text-red-600">{message}</span>;
}

export function PasswordForm({ email }: { email: string }) {
  const [state, formAction] = useActionState(changePassword, emptyFormState);
  const errors = state.errors;

  return (
    <Panel
      title="Account"
      description={`Signed in as ${email}. Change the password you were given on first deploy.`}
    >
      <form action={formAction} className="space-y-5">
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

        {/* Helps password managers associate the credential with this account. */}
        <input
          type="text"
          name="username"
          value={email}
          autoComplete="username"
          readOnly
          hidden
        />

        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Current password">
            <Input
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              required
            />
            <ErrorText message={errors.currentPassword} />
          </Field>
          <Field label="New password" hint="At least 10 characters.">
            <Input
              name="newPassword"
              type="password"
              autoComplete="new-password"
              minLength={10}
              required
            />
            <ErrorText message={errors.newPassword} />
          </Field>
          <Field label="Confirm new password">
            <Input
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={10}
              required
            />
            <ErrorText message={errors.confirmPassword} />
          </Field>
        </div>

        <SaveButton />
      </form>
    </Panel>
  );
}
