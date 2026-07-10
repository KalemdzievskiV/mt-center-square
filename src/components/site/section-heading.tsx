import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/cn";

export function SectionHeading({
  title,
  subtitle,
  align = "center",
}: {
  title: string;
  subtitle?: string;
  align?: "center" | "left";
}) {
  return (
    <Reveal className={cn(align === "center" && "text-center")}>
      <h2 className="font-display text-4xl font-semibold tracking-tight text-ink-900 text-balance-pretty md:text-5xl">
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            "mt-4 max-w-2xl text-lg leading-relaxed text-muted",
            align === "center" && "mx-auto",
          )}
        >
          {subtitle}
        </p>
      )}
      <span
        aria-hidden="true"
        className={cn(
          "mt-7 block h-px w-16 bg-accent",
          align === "center" && "mx-auto",
        )}
      />
    </Reveal>
  );
}
