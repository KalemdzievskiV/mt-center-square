/**
 * Shared shape for `useActionState` forms.
 *
 * Kept out of the `"use server"` modules on purpose: those may only export
 * async functions, so constants and types have to live somewhere else.
 *
 * `values` carries the submitted fields back to the client. React 19 resets an
 * uncontrolled form once its action resolves, restoring every input to its
 * current `defaultValue`. Without echoing the submission back, a validation
 * error would silently wipe everything the user typed — and, where a field is
 * `required`, leave the form unable to submit again.
 */
export type FormValues = Record<string, string | string[]>;

export type FormState = {
  ok: boolean;
  message: string | null;
  errors: Record<string, string>;
  values?: FormValues;
};

export const emptyFormState: FormState = {
  ok: false,
  message: null,
  errors: {},
};

/** `defaultValue` for a text field: the rejected submission, else the stored value. */
export function keep(
  values: FormValues | undefined,
  field: string,
  fallback: string | number | null | undefined,
): string {
  const submitted = values?.[field];
  if (typeof submitted === "string") return submitted;
  return fallback === null || fallback === undefined ? "" : String(fallback);
}

/** `defaultChecked` for a checkbox that is one of many with the same name. */
export function keptInList(
  values: FormValues | undefined,
  field: string,
  option: string,
  fallback: boolean,
): boolean {
  const submitted = values?.[field];
  if (Array.isArray(submitted)) return submitted.includes(option);
  return fallback;
}

/** `defaultChecked` for a standalone checkbox submitted as "on". */
export function keptFlag(
  values: FormValues | undefined,
  field: string,
  fallback: boolean,
): boolean {
  const submitted = values?.[field];
  if (typeof submitted === "string") return submitted === "on";
  return fallback;
}
