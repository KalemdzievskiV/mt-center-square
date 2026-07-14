"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession, destroySessionCookie } from "@/lib/auth";
import { deleteUpload, saveUpload, ImageError } from "@/lib/images";
import {
  fieldErrors,
  roomSchema,
  settingsSchema,
  type RoomInput,
} from "@/lib/validation";
import type { FormState, FormValues } from "@/lib/form-state";

function fail(
  message: string,
  errors: Record<string, string> = {},
  values?: FormValues,
): FormState {
  return { ok: false, message, errors, values };
}

/** Public pages are `force-dynamic`, but the layout and any cached RSC payloads still need busting. */
function revalidateSite() {
  revalidatePath("/", "layout");
}

/**
 * Pull the variable-length price-tier rows out of FormData. Every rendered row
 * emits exactly one of each field (in DOM order), so the four arrays stay
 * index-aligned — the same repeated-name convention as `amenities`.
 */
function readTierRows(formData: FormData) {
  const guests = formData.getAll("tierGuests").map(String);
  const price4h = formData.getAll("tierPrice4h").map(String);
  const priceOvernight = formData.getAll("tierPriceOvernight").map(String);
  const price24h = formData.getAll("tierPrice24h").map(String);
  return guests.map((count, i) => ({
    guests: count,
    price4h: price4h[i] ?? "",
    priceOvernight: priceOvernight[i] ?? "",
    price24h: price24h[i] ?? "",
  }));
}

function readRoomForm(formData: FormData) {
  const values: FormValues = {
    slug: String(formData.get("slug") ?? ""),
    nameMk: String(formData.get("nameMk") ?? ""),
    nameEn: String(formData.get("nameEn") ?? ""),
    descMk: String(formData.get("descMk") ?? ""),
    descEn: String(formData.get("descEn") ?? ""),
    capacity: String(formData.get("capacity") ?? "2"),
    sizeM2: String(formData.get("sizeM2") ?? ""),
    amenities: formData.getAll("amenities").map(String),
    sortOrder: String(formData.get("sortOrder") ?? "0"),
    published: formData.get("published") === "on" ? "on" : "",
  };
  const parsed = roomSchema.safeParse({
    ...values,
    published: values.published === "on",
    priceTiers: readTierRows(formData),
  });
  return { parsed, values };
}

async function persistRoom(id: string | null, data: RoomInput) {
  const clash = await prisma.room.findFirst({
    where: { slug: data.slug, ...(id ? { NOT: { id } } : {}) },
    select: { id: true },
  });
  if (clash) {
    return { slug: "Another apartment already uses this slug." };
  }

  const { priceTiers, ...fields } = data;
  if (id) {
    // Replace the whole tier set in one nested write.
    await prisma.room.update({
      where: { id },
      data: { ...fields, priceTiers: { deleteMany: {}, create: priceTiers } },
    });
  } else {
    await prisma.room.create({
      data: { ...fields, priceTiers: { create: priceTiers } },
    });
  }
  return null;
}

export async function createRoom(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireSession();

  const { parsed, values } = readRoomForm(formData);
  if (!parsed.success) {
    return fail(
      "Please correct the highlighted fields.",
      fieldErrors(parsed.error),
      values,
    );
  }

  const errors = await persistRoom(null, parsed.data);
  if (errors) return fail("Could not save the apartment.", errors, values);

  revalidateSite();
  redirect("/admin/rooms");
}

export async function updateRoom(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireSession();

  const id = String(formData.get("id") ?? "");
  if (!id) return fail("Missing apartment id.");

  const { parsed, values } = readRoomForm(formData);
  if (!parsed.success) {
    return fail(
      "Please correct the highlighted fields.",
      fieldErrors(parsed.error),
      values,
    );
  }

  const errors = await persistRoom(id, parsed.data);
  if (errors) return fail("Could not save the apartment.", errors, values);

  revalidateSite();
  revalidatePath(`/admin/rooms/${id}`);
  return { ok: true, message: "Saved.", errors: {} };
}

export async function deleteRoom(formData: FormData): Promise<void> {
  await requireSession();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  // Remove the files first: the DB rows cascade away, and an orphaned row is
  // easier to spot than an orphaned file.
  const images = await prisma.roomImage.findMany({
    where: { roomId: id },
    select: { filename: true },
  });
  await Promise.all(images.map((image) => deleteUpload(image.filename)));

  await prisma.room.delete({ where: { id } });
  revalidateSite();
  redirect("/admin/rooms");
}

export async function toggleRoomPublished(formData: FormData): Promise<void> {
  await requireSession();
  const id = String(formData.get("id") ?? "");
  const room = await prisma.room.findUnique({ where: { id } });
  if (!room) return;

  await prisma.room.update({
    where: { id },
    data: { published: !room.published },
  });
  revalidateSite();
  revalidatePath("/admin/rooms");
}

export async function uploadRoomImages(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireSession();

  const roomId = String(formData.get("roomId") ?? "");
  if (!roomId) return fail("Missing apartment id.");

  const files = formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (files.length === 0) return fail("Choose at least one image.");

  const [existingCount, maxOrder] = await Promise.all([
    prisma.roomImage.count({ where: { roomId } }),
    prisma.roomImage.aggregate({
      where: { roomId },
      _max: { sortOrder: true },
    }),
  ]);

  let next = (maxOrder._max.sortOrder ?? -1) + 1;
  let saved = 0;

  for (const [index, file] of files.entries()) {
    let filename: string;
    try {
      filename = await saveUpload(file);
    } catch (error) {
      if (error instanceof ImageError) {
        return fail(
          saved > 0
            ? `Uploaded ${saved} image(s), then stopped: ${error.message}`
            : error.message,
        );
      }
      throw error;
    }

    await prisma.roomImage.create({
      data: {
        roomId,
        filename,
        sortOrder: next++,
        // The very first image a room ever gets becomes its cover.
        isCover: existingCount === 0 && index === 0,
      },
    });
    saved += 1;
  }

  revalidateSite();
  revalidatePath(`/admin/rooms/${roomId}`);
  return { ok: true, message: `Uploaded ${saved} image(s).`, errors: {} };
}

export async function deleteRoomImage(formData: FormData): Promise<void> {
  await requireSession();
  const id = String(formData.get("imageId") ?? "");

  const image = await prisma.roomImage.findUnique({ where: { id } });
  if (!image) return;

  await prisma.roomImage.delete({ where: { id } });
  await deleteUpload(image.filename);

  // If the cover was removed, promote whatever image now sorts first so the
  // room never renders without a cover.
  if (image.isCover) {
    const replacement = await prisma.roomImage.findFirst({
      where: { roomId: image.roomId },
      orderBy: { sortOrder: "asc" },
    });
    if (replacement) {
      await prisma.roomImage.update({
        where: { id: replacement.id },
        data: { isCover: true },
      });
    }
  }

  revalidateSite();
  revalidatePath(`/admin/rooms/${image.roomId}`);
}

export async function setCoverImage(formData: FormData): Promise<void> {
  await requireSession();
  const id = String(formData.get("imageId") ?? "");

  const image = await prisma.roomImage.findUnique({ where: { id } });
  if (!image) return;

  await prisma.$transaction([
    prisma.roomImage.updateMany({
      where: { roomId: image.roomId },
      data: { isCover: false },
    }),
    prisma.roomImage.update({ where: { id }, data: { isCover: true } }),
  ]);

  revalidateSite();
  revalidatePath(`/admin/rooms/${image.roomId}`);
}

/** Swap an image with its neighbour, so the owner can reorder without drag-and-drop. */
export async function moveRoomImage(formData: FormData): Promise<void> {
  await requireSession();
  const id = String(formData.get("imageId") ?? "");
  const direction = formData.get("direction") === "up" ? "up" : "down";

  const image = await prisma.roomImage.findUnique({ where: { id } });
  if (!image) return;

  const neighbour = await prisma.roomImage.findFirst({
    where: {
      roomId: image.roomId,
      sortOrder:
        direction === "up"
          ? { lt: image.sortOrder }
          : { gt: image.sortOrder },
    },
    orderBy: { sortOrder: direction === "up" ? "desc" : "asc" },
  });
  if (!neighbour) return;

  await prisma.$transaction([
    prisma.roomImage.update({
      where: { id: image.id },
      data: { sortOrder: neighbour.sortOrder },
    }),
    prisma.roomImage.update({
      where: { id: neighbour.id },
      data: { sortOrder: image.sortOrder },
    }),
  ]);

  revalidateSite();
  revalidatePath(`/admin/rooms/${image.roomId}`);
}

export async function updateSettings(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireSession();

  const raw = Object.fromEntries(
    [
      "phone",
      "email",
      "addressMk",
      "addressEn",
      "facebookUrl",
      "instagramUrl",
      "mapEmbedUrl",
      "heroTitleMk",
      "heroTitleEn",
      "heroSubMk",
      "heroSubEn",
      "aboutMk",
      "aboutEn",
      "checkIn",
      "checkOut",
    ].map((key) => [key, String(formData.get(key) ?? "")]),
  );

  const parsed = settingsSchema.safeParse({
    ...raw,
    priceTiers: readTierRows(formData),
  });
  if (!parsed.success) {
    return fail(
      "Please correct the highlighted fields.",
      fieldErrors(parsed.error),
      raw,
    );
  }

  const { priceTiers, ...settingsFields } = parsed.data;

  // DefaultPriceTier has no FK to Settings, so replace the set explicitly.
  // Wrapped in a transaction so a partial write can never leave the site with
  // no default rate card.
  await prisma.$transaction([
    prisma.settings.upsert({
      where: { id: 1 },
      update: settingsFields,
      create: { id: 1, ...settingsFields },
    }),
    prisma.defaultPriceTier.deleteMany({}),
    prisma.defaultPriceTier.createMany({ data: priceTiers }),
  ]);

  revalidateSite();
  revalidatePath("/admin/settings");
  return { ok: true, message: "Settings saved.", errors: {} };
}

export async function uploadHeroImage(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireSession();

  const file = formData.get("heroImage");
  if (!(file instanceof File) || file.size === 0) {
    return fail("Choose an image.");
  }

  let filename: string;
  try {
    filename = await saveUpload(file);
  } catch (error) {
    if (error instanceof ImageError) return fail(error.message);
    throw error;
  }

  const previous = await prisma.settings.findUnique({ where: { id: 1 } });
  await prisma.settings.upsert({
    where: { id: 1 },
    update: { heroImage: filename },
    create: { id: 1, heroImage: filename },
  });

  // The old hero is not referenced by any room, so nothing else can be using it.
  if (previous?.heroImage) await deleteUpload(previous.heroImage);

  revalidateSite();
  revalidatePath("/admin/settings");
  return { ok: true, message: "Hero photo updated.", errors: {} };
}

export async function removeHeroImage(): Promise<void> {
  await requireSession();

  const settings = await prisma.settings.findUnique({ where: { id: 1 } });
  if (!settings?.heroImage) return;

  await prisma.settings.update({
    where: { id: 1 },
    data: { heroImage: "" },
  });
  await deleteUpload(settings.heroImage);

  revalidateSite();
  revalidatePath("/admin/settings");
}

export async function changePassword(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const session = await requireSession();

  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  if (next.length < 10) {
    return fail("Password must be at least 10 characters.", {
      newPassword: "Too short.",
    });
  }
  if (next !== confirm) {
    return fail("The new passwords do not match.", {
      confirmPassword: "Does not match.",
    });
  }

  const user = await prisma.adminUser.findUnique({
    where: { id: session.userId },
  });
  if (!user) return fail("Account not found.");

  if (!(await bcrypt.compare(current, user.passwordHash))) {
    return fail("Current password is incorrect.", {
      currentPassword: "Incorrect.",
    });
  }

  await prisma.adminUser.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(next, 12) },
  });

  return { ok: true, message: "Password updated.", errors: {} };
}

export async function logout(): Promise<void> {
  await destroySessionCookie();
  redirect("/admin/login");
}
