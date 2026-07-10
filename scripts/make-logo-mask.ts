/**
 * Turn the supplied logo (white artwork on a flat dark square) into an alpha
 * mask, so the header and footer can paint it in `currentColor`.
 *
 * The mark is monochrome, so luminance *is* the coverage: white strokes become
 * opaque, the dark background becomes transparent, and the dark "MT" letters
 * inside the white square knock out — which is exactly the intended look on any
 * background. The result is used with `mask-image`, letting one file serve both
 * the dark hero header (painted white) and the light scrolled header (navy).
 *
 * Re-run after replacing public/logo-source.png:
 *   npx tsx scripts/make-logo-mask.ts
 */
import sharp from "sharp";
import path from "node:path";

const SOURCE = path.join("public", "logo-source.png");
const OUT = path.join("public", "logo-mask.png");

/**
 * Luminance of the logo's flat background is ~20. Everything at or below FLOOR
 * becomes fully transparent; everything at or above CEIL becomes fully opaque.
 * Fixed values rather than `normalise()`, whose output depends on whatever the
 * darkest and brightest pixels happen to be.
 */
const FLOOR = 26;
const CEIL = 235;

/** A pixel counts as artwork, for bounding-box purposes, above this coverage. */
const BBOX_THRESHOLD = 8;

function stretch(value: number): number {
  if (value <= FLOOR) return 0;
  if (value >= CEIL) return 255;
  return Math.round(((value - FLOOR) * 255) / (CEIL - FLOOR));
}

async function main() {
  const { data, info } = await sharp(SOURCE)
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  const mask = Buffer.alloc(width * height);
  for (let i = 0; i < mask.length; i++) mask[i] = stretch(data[i]!);

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (mask[y * width + x]! > BBOX_THRESHOLD) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) throw new Error("Logo appears to be blank.");

  const w = maxX - minX + 1;
  const h = maxY - minY + 1;

  // Crop the mask in memory: chaining sharp's `extract` after `joinChannel`
  // is silently ignored.
  const cropped = Buffer.alloc(w * h);
  for (let y = 0; y < h; y++) {
    mask.copy(cropped, y * w, (minY + y) * width + minX, (minY + y) * width + minX + w);
  }

  const white = Buffer.alloc(w * h * 3, 255);
  await sharp(white, { raw: { width: w, height: h, channels: 3 } })
    .joinChannel(cropped, { raw: { width: w, height: h, channels: 1 } })
    .png()
    .toFile(OUT);

  const clear = cropped.filter((v) => v === 0).length;
  const solid = cropped.filter((v) => v === 255).length;
  console.log(
    `wrote ${OUT} — ${w}x${h} (from ${width}x${height}), aspect ${(w / h).toFixed(3)}\n` +
      `  transparent ${clear}px · opaque ${solid}px · soft edges ${w * h - clear - solid}px`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
