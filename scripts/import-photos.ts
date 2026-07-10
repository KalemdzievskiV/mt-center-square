/**
 * Bulk-import photos from a directory, bypassing the admin panel.
 *
 * Files go through the same pipeline as an upload (capped, converted to WebP,
 * EXIF stripped), so nothing here is a shortcut around the normal path — it
 * just saves the owner from clicking through the UI for the initial set.
 *
 *   npx tsx scripts/import-photos.ts <directory>
 *
 * The mapping below says which photo belongs to which apartment; the first
 * entry of each list becomes that apartment's cover. `HERO` becomes the
 * homepage hero. Rerunning replaces the photos of the apartments named here
 * and deletes the files they previously referenced.
 */
import "dotenv/config";
import { readFile, mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { newStoredName, processImage } from "../src/lib/image-pipeline";

const HERO = "mtcover.jpeg";

/** slug -> photo filenames, cover first. */
const ROOM_PHOTOS: Record<string, string[]> = {
  "standard-apartment": ["mt4.jpeg", "mt2.jpeg"],
  "deluxe-apartment": ["mt1.jpeg", "mt3.jpeg"],
  "family-suite": ["mt5.jpeg", "mt6.jpeg"],
};

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const uploadDir = path.resolve(process.env.UPLOAD_DIR || "./uploads");

async function store(sourcePath: string): Promise<string> {
  const output = await processImage(await readFile(sourcePath));
  const filename = newStoredName();
  await writeFile(path.join(uploadDir, filename), output);
  return filename;
}

async function removeQuietly(filename: string) {
  try {
    await unlink(path.join(uploadDir, filename));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
}

async function main() {
  const source = process.argv[2];
  if (!source) throw new Error("Usage: tsx scripts/import-photos.ts <directory>");

  await mkdir(uploadDir, { recursive: true });

  for (const [slug, photos] of Object.entries(ROOM_PHOTOS)) {
    const room = await prisma.room.findUnique({ where: { slug } });
    if (!room) {
      console.warn(`! no apartment with slug "${slug}" — skipping`);
      continue;
    }

    const existing = await prisma.roomImage.findMany({
      where: { roomId: room.id },
    });
    await prisma.roomImage.deleteMany({ where: { roomId: room.id } });
    for (const image of existing) await removeQuietly(image.filename);

    for (const [index, photo] of photos.entries()) {
      const filename = await store(path.join(source, photo));
      await prisma.roomImage.create({
        data: {
          roomId: room.id,
          filename,
          alt: room.nameEn,
          sortOrder: index,
          isCover: index === 0,
        },
      });
    }
    console.log(`✔ ${slug}: ${photos.length} photo(s), cover ${photos[0]}`);
  }

  const settings = await prisma.settings.findUnique({ where: { id: 1 } });
  const heroFilename = await store(path.join(source, HERO));
  await prisma.settings.upsert({
    where: { id: 1 },
    update: { heroImage: heroFilename },
    create: { id: 1, heroImage: heroFilename },
  });
  if (settings?.heroImage) await removeQuietly(settings.heroImage);
  console.log(`✔ hero: ${HERO}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
