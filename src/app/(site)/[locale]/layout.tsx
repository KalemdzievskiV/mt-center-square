import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Inter, Cormorant_Garamond } from "next/font/google";
import "../../globals.css";
import { LOCALES, LOCALE_TAG, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getSettings } from "@/lib/data";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

const sans = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans-custom",
  display: "swap",
});

const display = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display-custom",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MT Center Square — Skopje",
    template: "%s · MT Center Square",
  },
  description:
    "Apartments in the heart of Skopje, steps from the city centre. 4-hour, overnight and 24-hour stays.",
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [dict, settings] = await Promise.all([
    Promise.resolve(getDictionary(locale)),
    getSettings(),
  ]);

  return (
    <html lang={LOCALE_TAG[locale]} className={`${sans.variable} ${display.variable}`}>
      <body className="min-h-dvh font-sans antialiased flex flex-col">
        <SiteHeader locale={locale} dict={dict} phone={settings.phone} />
        <main className="flex-1">{children}</main>
        <SiteFooter locale={locale} dict={dict} settings={settings} />
      </body>
    </html>
  );
}
