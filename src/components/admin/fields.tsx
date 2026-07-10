import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const controlClass =
  "w-full rounded-lg border border-ink-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 " +
  "placeholder:text-ink-400 transition-colors duration-200 " +
  "focus:border-ink-500 focus:outline-none disabled:opacity-60";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-ink-500">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-ink-400">{hint}</span>}
    </label>
  );
}

export function Input({ className, ...rest }: ComponentProps<"input">) {
  return <input className={cn(controlClass, className)} {...rest} />;
}

export function Textarea({ className, ...rest }: ComponentProps<"textarea">) {
  return (
    <textarea className={cn(controlClass, "resize-y", className)} {...rest} />
  );
}

export function Checkbox({
  label,
  className,
  ...rest
}: ComponentProps<"input"> & { label: string }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-2.5 text-sm text-ink-700",
        className,
      )}
    >
      <input
        type="checkbox"
        className="h-4 w-4 rounded border-ink-300 accent-ink-800"
        {...rest}
      />
      {label}
    </label>
  );
}

export function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-xl border border-ink-200 bg-white p-6 md:p-8">
      <h2 className="text-lg font-semibold text-ink-900">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-ink-500">{description}</p>
      )}
      <div className="mt-6">{children}</div>
    </section>
  );
}
