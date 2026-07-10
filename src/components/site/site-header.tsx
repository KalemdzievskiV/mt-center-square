"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { LocaleSwitch } from "./locale-switch";
import { Wordmark } from "./wordmark";
import { telHref } from "@/lib/phone";
import { cn } from "@/lib/cn";

export function SiteHeader({
  locale,
  dict,
  phone,
}: {
  locale: Locale;
  dict: Dictionary;
  phone: string;
}) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const onHome = pathname === `/${locale}`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu whenever navigation completes.
  useEffect(() => setOpen(false), [pathname]);

  // The menu is a full-screen overlay; stop the page behind it from scrolling.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/rooms`, label: dict.nav.rooms },
    { href: `/${locale}/gallery`, label: dict.nav.gallery },
    { href: `/${locale}/contact`, label: dict.nav.contact },
  ];

  // Transparent over the hero, solid once scrolled or on interior pages.
  const solid = scrolled || !onHome;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-out-expo",
          solid
            ? "bg-paper/85 text-ink-900 backdrop-blur-xl border-b border-ink-200/60"
            : "bg-transparent text-on-dark border-b border-transparent",
        )}
      >
        <div className="container-page flex h-18 items-center justify-between py-4">
          <Link href={`/${locale}`} className="shrink-0">
            <Wordmark className="h-8 w-auto" />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((link) => {
              const active =
                link.href === `/${locale}`
                  ? pathname === link.href
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className="group relative px-4 py-2 text-sm tracking-wide"
                >
                  <span
                    className={cn(
                      "transition-opacity duration-300",
                      active
                        ? "opacity-100"
                        : "opacity-70 group-hover:opacity-100",
                    )}
                  >
                    {link.label}
                  </span>
                  <span
                    className={cn(
                      "absolute inset-x-4 -bottom-px h-px origin-left bg-current transition-transform duration-500 ease-out-expo",
                      active
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100",
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {phone && (
              <a
                href={telHref(phone)}
                className="hidden text-sm tracking-wide opacity-80 transition-opacity hover:opacity-100 lg:block"
              >
                {phone}
              </a>
            )}
            <LocaleSwitch
              current={locale}
              label={dict.common.languageSwitch}
              className="hidden sm:flex"
            />
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-label={dict.common.menu}
              className="-mr-2 flex h-10 w-10 items-center justify-center md:hidden"
            >
              <span className="flex w-5 flex-col gap-1.5">
                <span className="block h-px w-full bg-current" />
                <span className="block h-px w-full bg-current" />
                <span className="block h-px w-full bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/*
        Rendered as a sibling of <header>, never inside it. The header sets
        `backdrop-filter`, which makes it the containing block for any
        `position: fixed` descendant — nesting the overlay there collapsed it to
        the height of the header bar.
      */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-60 flex flex-col bg-ink-950 text-on-dark md:hidden"
          >
            <div className="container-page flex h-18 shrink-0 items-center justify-between py-4">
              <Wordmark className="h-8 w-auto" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={dict.gallery.close}
                className="-mr-2 flex h-10 w-10 items-center justify-center"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path d="M5 5l14 14M19 5L5 19" />
                </svg>
              </button>
            </div>

            <nav className="container-page flex flex-1 flex-col overflow-y-auto pt-6 pb-10">
              {links.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={reduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i + 0.06, duration: 0.35 }}
                >
                  <Link
                    href={link.href}
                    className="block border-b border-ink-800 py-5 font-display text-3xl"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}

              <div className="mt-auto pt-10">
                {phone && (
                  <a
                    href={telHref(phone)}
                    className="flex w-full items-center justify-center gap-3 rounded-full bg-paper px-6 py-4 font-medium text-ink-950"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1l-2.3 2.2z" />
                    </svg>
                    {dict.contact.callUs} · {phone}
                  </a>
                )}
                <div className="mt-6 flex justify-center">
                  <LocaleSwitch
                    current={locale}
                    label={dict.common.languageSwitch}
                  />
                </div>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
