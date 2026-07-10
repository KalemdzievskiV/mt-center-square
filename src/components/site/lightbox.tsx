"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { imageUrl } from "@/lib/image-url";
import type { Dictionary } from "@/i18n/dictionaries";

export type LightboxImage = { filename: string; alt: string };

export function ImageGrid({
  images,
  dict,
  className = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
}: {
  images: LightboxImage[];
  dict: Dictionary;
  className?: string;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const open = index !== null;

  const close = useCallback(() => setIndex(null), []);
  const step = useCallback(
    (delta: number) =>
      setIndex((current) =>
        current === null
          ? null
          : (current + delta + images.length) % images.length,
      ),
    [images.length],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, step]);

  return (
    <>
      <div className={className}>
        {images.map((image, i) => (
          <motion.button
            key={image.filename}
            type="button"
            onClick={() => setIndex(i)}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{
              duration: 0.6,
              delay: (i % 3) * 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="group relative aspect-4/3 overflow-hidden rounded-xl bg-ink-100"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl(image.filename)}
              alt={image.alt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1.1s] ease-out-expo group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-ink-950/0 transition-colors duration-500 group-hover:bg-ink-950/15" />
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-100 flex items-center justify-center bg-ink-950/95 backdrop-blur-sm"
            onClick={close}
          >
            <button
              type="button"
              onClick={close}
              aria-label={dict.gallery.close}
              className="absolute top-6 right-6 z-10 grid h-11 w-11 place-items-center rounded-full text-2xl text-on-dark transition-colors hover:bg-white/10"
            >
              ×
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label={dict.gallery.previous}
                  onClick={(event) => {
                    event.stopPropagation();
                    step(-1);
                  }}
                  className="absolute left-4 z-10 grid h-12 w-12 place-items-center rounded-full text-2xl text-on-dark transition-colors hover:bg-white/10 sm:left-8"
                >
                  ‹
                </button>
                <button
                  type="button"
                  aria-label={dict.gallery.next}
                  onClick={(event) => {
                    event.stopPropagation();
                    step(1);
                  }}
                  className="absolute right-4 z-10 grid h-12 w-12 place-items-center rounded-full text-2xl text-on-dark transition-colors hover:bg-white/10 sm:right-8"
                >
                  ›
                </button>
              </>
            )}

            <motion.img
              key={images[index]!.filename}
              src={imageUrl(images[index]!.filename)}
              alt={images[index]!.alt}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="max-h-[86dvh] max-w-[92vw] rounded-lg object-contain"
            />

            {images.length > 1 && (
              <p className="absolute bottom-6 text-sm text-ink-400">
                {index + 1} / {images.length}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
