"use client";

import { motion, useReducedMotion } from "motion/react";
import { ButtonLink } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

export function Hero({
  locale,
  dict,
  title,
  subtitle,
  imageUrl,
}: {
  locale: Locale;
  dict: Dictionary;
  title: string;
  subtitle: string;
  imageUrl: string | null;
}) {
  const reduced = useReducedMotion();

  const rise = (delay: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <section className="relative flex min-h-dvh items-center overflow-hidden bg-ink-950">
      {imageUrl ? (
        <motion.img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          initial={reduced ? undefined : { scale: 1.12 }}
          animate={reduced ? undefined : { scale: 1 }}
          transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        />
      ) : (
        // Until the owner uploads a cover photo, a quiet gradient stands in.
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(120%_100%_at_20%_0%,var(--color-ink-700),var(--color-ink-950)_65%)]"
        />
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-ink-950 via-ink-950/60 to-ink-950/30"
      />

      <div className="container-page relative z-10 pt-28 pb-24">
        <motion.p
          {...rise(0.1)}
          className="text-xs font-medium uppercase tracking-[0.4em] text-ink-300"
        >
          {locale === "mk" ? "Скопје" : "Skopje"}
        </motion.p>

        <motion.h1
          {...rise(0.22)}
          className="mt-6 max-w-4xl font-display text-5xl leading-[1.02] tracking-tight text-on-dark text-balance-pretty sm:text-7xl lg:text-8xl"
        >
          {title}
        </motion.h1>

        <motion.p
          {...rise(0.34)}
          className="mt-7 max-w-xl text-lg leading-relaxed text-ink-200"
        >
          {subtitle}
        </motion.p>

        <motion.div {...rise(0.46)} className="mt-11 flex flex-wrap gap-4">
          <ButtonLink href={`/${locale}/rooms`} variant="light" size="lg">
            {dict.hero.cta}
          </ButtonLink>
          <ButtonLink
            href={`/${locale}/contact`}
            variant="outline"
            size="lg"
            className="text-on-dark"
          >
            {dict.hero.ctaSecondary}
          </ButtonLink>
        </motion.div>
      </div>

      {!reduced && (
        <motion.div
          className="absolute inset-x-0 bottom-8 z-10 flex justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          <motion.span
            className="text-[0.6rem] uppercase tracking-[0.35em] text-ink-300"
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          >
            {dict.hero.scroll}
          </motion.span>
        </motion.div>
      )}
    </section>
  );
}
