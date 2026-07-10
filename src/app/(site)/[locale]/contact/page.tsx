import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getSettings } from "@/lib/data";
import { telHref } from "@/lib/phone";
import { PageHeader } from "@/components/site/page-header";
import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).contact.title };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const settings = await getSettings();
  const address = locale === "mk" ? settings.addressMk : settings.addressEn;

  const rows = [
    settings.phone && {
      label: dict.contact.phone,
      value: settings.phone,
      href: telHref(settings.phone),
    },
    settings.email && {
      label: dict.contact.email,
      value: settings.email,
      href: `mailto:${settings.email}`,
    },
    address && { label: dict.contact.address, value: address, href: null },
    { label: dict.contact.checkIn, value: settings.checkIn, href: null },
    { label: dict.contact.checkOut, value: settings.checkOut, href: null },
  ].filter(Boolean) as Array<{
    label: string;
    value: string;
    href: string | null;
  }>;

  return (
    <>
      <PageHeader title={dict.contact.title} subtitle={dict.contact.subtitle} />

      <section className="container-page grid gap-14 pb-24 md:pb-32 lg:grid-cols-2">
        <Reveal>
          <dl className="divide-y divide-border-subtle border-y border-border-subtle">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-6 py-5"
              >
                <dt className="text-xs uppercase tracking-[0.22em] text-muted">
                  {row.label}
                </dt>
                <dd className="text-right text-ink-900">
                  {row.href ? (
                    <a
                      href={row.href}
                      className="transition-colors duration-300 hover:text-accent-strong"
                    >
                      {row.value}
                    </a>
                  ) : (
                    row.value
                  )}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap gap-4">
            {settings.phone && (
              <ButtonLink href={telHref(settings.phone)} size="lg">
                {dict.contact.callUs}
              </ButtonLink>
            )}
            {settings.facebookUrl && (
              <ButtonLink
                href={settings.facebookUrl}
                variant="outline"
                size="lg"
                target="_blank"
                rel="noreferrer noopener"
                className="text-ink-900"
              >
                Facebook
              </ButtonLink>
            )}
            {settings.instagramUrl && (
              <ButtonLink
                href={settings.instagramUrl}
                variant="outline"
                size="lg"
                target="_blank"
                rel="noreferrer noopener"
                className="text-ink-900"
              >
                Instagram
              </ButtonLink>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="rounded-2xl bg-ink-950 p-10 text-on-dark">
            <h2 className="font-display text-3xl font-semibold">
              {dict.contact.howToBook}
            </h2>
            <p className="mt-5 leading-relaxed text-ink-300">
              {dict.contact.howToBookBody}
            </p>
          </div>

          {settings.mapEmbedUrl && (
            <div className="mt-6 aspect-video overflow-hidden rounded-2xl border border-border-subtle">
              <iframe
                src={settings.mapEmbedUrl}
                title={dict.contact.address}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full"
              />
            </div>
          )}
        </Reveal>
      </section>
    </>
  );
}
