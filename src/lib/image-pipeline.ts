import { randomUUID } from "node:crypto";
import sharp from "sharp";

export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024; // 12 MB
export const MAX_DIMENSION = 2400;

export const ACCEPTED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
]);

/** Stored files are always `<uuid>.webp`; anything else is not ours. */
export const STORED_NAME = /^[0-9a-f-]{36}\.webp$/;

export class ImageError extends Error {}

export function newStoredName(): string {
  return `${randomUUID()}.webp`;
}

/**
 * Normalise an image to a bounded, metadata-free WebP.
 *
 * Re-encoding through sharp is deliberate: it discards EXIF (including GPS),
 * caps the stored dimensions, and guarantees the bytes are a real image rather
 * than whatever the client claimed the MIME type was.
 *
 * Kept out of `lib/images.ts` (which is `server-only`, because it touches the
 * filesystem) so that CLI scripts can import it too.
 */
export async function processImage(input: Buffer): Promise<Buffer> {
  try {
    return await sharp(input, { failOn: "error" })
      .rotate() // honour EXIF orientation before the metadata is dropped
      .resize({
        width: MAX_DIMENSION,
        height: MAX_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new ImageError("That file could not be read as an image.");
  }
}
