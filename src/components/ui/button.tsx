import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide " +
  "transition-all duration-300 ease-out-expo " +
  "disabled:opacity-50 disabled:pointer-events-none";

// The brand is navy and white, so a solid button is one or the other: `primary`
// for light surfaces, `light` for dark ones (the hero, the footer).
const variants = {
  primary:
    "bg-ink-900 text-on-dark hover:bg-ink-800 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink-900/20",
  light:
    "bg-paper text-ink-950 hover:bg-white hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink-950/40",
  outline:
    "border border-current text-current hover:bg-current/10 hover:-translate-y-0.5",
  ghost: "text-current hover:bg-current/10",
} as const;

const sizes = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-sm",
  lg: "px-8 py-4 text-base",
} as const;

type StyleProps = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
};

export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: StyleProps = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant,
  size,
  className,
  children,
  ...rest
}: StyleProps & ComponentProps<"button"> & { children: ReactNode }) {
  return (
    <button className={buttonClass({ variant, size, className })} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  children,
  ...rest
}: StyleProps & ComponentProps<typeof Link> & { children: ReactNode }) {
  return (
    <Link className={buttonClass({ variant, size, className })} {...rest}>
      {children}
    </Link>
  );
}
