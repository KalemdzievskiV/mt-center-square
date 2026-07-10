import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getGalleryImages } from "@/lib/data";
import { ImageGrid } from "@/components/site/lightbox";
import { PageHeader } from "@/components/site/page-header";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).gallery.title };
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const images = await getGalleryImages();

  return (
    <>
      <PageHeader title={dict.gallery.title} subtitle={dict.gallery.subtitle} />

      <section className="container-page pb-24 md:pb-32">
        {images.length === 0 ? (
          <p className="py-20 text-center text-muted">{dict.gallery.empty}</p>
        ) : (
          <ImageGrid
            dict={dict}
            images={images.map((image) => ({
              filename: image.filename,
              alt:
                image.alt ||
                (locale === "mk" ? image.room.nameMk : image.room.nameEn),
            }))}
          />
        )}
      </section>
    </>
  );
}
