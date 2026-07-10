import Link from "next/link";
import type { Settings } from "@/lib/types";
import { telHref } from "@/lib/phone";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Wordmark } from "./wordmark";

export function SiteFooter({
  locale,
  dict,
  settings,
}: {
  locale: Locale;
  dict: Dictionary;
  settings: Settings;
}) {
  const address = locale === "mk" ? settings.addressMk : settings.addressEn;

  const socials = [
    { href: settings.facebookUrl, label: "Facebook" },
    { href: settings.instagramUrl, label: "Instagram" },
  ].filter((s) => s.href);

  return (
    <footer className="bg-ink-950 text-on-dark">
      <div className="container-page grid gap-12 py-16 md:grid-cols-3 md:py-20">
        <div>
          <Wordmark className="h-10 w-auto" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-300">
            {address}
          </p>
        </div>

        <nav className="flex flex-col gap-3 text-sm">
          {[
            { href: `/${locale}`, label: dict.nav.home },
            { href: `/${locale}/rooms`, label: dict.nav.rooms },
            { href: `/${locale}/gallery`, label: dict.nav.gallery },
            { href: `/${locale}/contact`, label: dict.nav.contact },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="w-fit text-ink-300 transition-colors duration-300 hover:text-on-dark"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-3 text-sm">
          {settings.phone && (
            <a
              href={telHref(settings.phone)}
              className="w-fit text-ink-300 transition-colors duration-300 hover:text-on-dark"
            >
              {settings.phone}
            </a>
          )}
          {settings.email && (
            <a
              href={`mailto:${settings.email}`}
              className="w-fit text-ink-300 transition-colors duration-300 hover:text-on-dark"
            >
              {settings.email}
            </a>
          )}
          {socials.length > 0 && (
            <div className="mt-3">
              <p className="text-xs uppercase tracking-[0.24em] text-ink-500">
                {dict.contact.follow}
              </p>
              <div className="mt-3 flex gap-4">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-ink-300 transition-colors duration-300 hover:text-on-dark"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-ink-800">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-ink-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} MT Center Square. {dict.footer.rights}
          </p>
          <p>{dict.footer.builtIn}</p>
        </div>
      </div>
    </footer>
  );
}
