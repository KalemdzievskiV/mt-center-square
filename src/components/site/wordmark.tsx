import { cn } from "@/lib/cn";

/** Intrinsic aspect of public/logo-mask.png, printed by scripts/make-logo-mask.ts. */
const ASPECT = 361 / 136;

/**
 * The MT Center Square mark.
 *
 * `public/logo-mask.png` is the logo reduced to an alpha channel, so painting it
 * with `currentColor` gives white on the transparent hero header and navy on the
 * light scrolled header — from one file, with the "MT" letters knocking out of
 * the square either way. Regenerate it with `npx tsx scripts/make-logo-mask.ts`
 * after replacing `public/logo-source.png`.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="MT Center Square, Skopje"
      className={cn("block bg-current", className)}
      style={{
        aspectRatio: ASPECT,
        maskImage: "url(/logo-mask.png)",
        WebkitMaskImage: "url(/logo-mask.png)",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskPosition: "left center",
        WebkitMaskPosition: "left center",
      }}
    />
  );
}
