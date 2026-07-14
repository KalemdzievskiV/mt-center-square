import "server-only";
import { prisma } from "./prisma";

/** The settings singleton, created on demand so a fresh DB never 500s. */
export async function getSettings() {
  return prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });
}

/** Cover photo first, then the owner's chosen order. */
const imagesOrdered = {
  orderBy: [{ isCover: "desc" as const }, { sortOrder: "asc" as const }],
};

/** Room fetches always carry images and price tiers, both in a stable order. */
const roomRelations = {
  images: imagesOrdered,
  priceTiers: { orderBy: { guests: "asc" as const } },
};

/** The site-wide default rate card, one row per guest count. */
export async function getDefaultPriceTiers() {
  return prisma.defaultPriceTier.findMany({ orderBy: { guests: "asc" } });
}

export async function getPublishedRooms() {
  return prisma.room.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: roomRelations,
  });
}

export async function getRoomBySlug(slug: string) {
  return prisma.room.findFirst({
    where: { slug, published: true },
    include: roomRelations,
  });
}

export async function getAllRoomsForAdmin() {
  return prisma.room.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: roomRelations,
  });
}

export async function getRoomByIdForAdmin(id: string) {
  return prisma.room.findUnique({
    where: { id },
    include: roomRelations,
  });
}

/** Every published image across every published room, for the gallery page. */
export async function getGalleryImages() {
  return prisma.roomImage.findMany({
    where: { room: { published: true } },
    orderBy: [{ room: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    include: { room: { select: { nameMk: true, nameEn: true, slug: true } } },
  });
}
