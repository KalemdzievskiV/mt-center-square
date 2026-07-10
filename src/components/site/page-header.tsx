import { Reveal } from "@/components/ui/reveal";

/** Interior-page banner. Padded to clear the fixed header. */
export function PageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <header className="container-page pt-36 pb-16 md:pt-44 md:pb-20">
      <Reveal>
        <h1 className="font-display text-5xl font-semibold tracking-tight text-ink-900 text-balance-pretty md:text-6xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            {subtitle}
          </p>
        )}
      </Reveal>
    </header>
  );
}
