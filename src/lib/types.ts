import type {
  RoomModel,
  RoomImageModel,
  SettingsModel,
} from "@/generated/prisma/models";

export type Room = RoomModel;
export type RoomImage = RoomImageModel;
export type Settings = SettingsModel;

export type RoomWithImages = Room & { images: RoomImage[] };

/** The three site-wide fallback prices a room may override. */
export type RateDefaults = Pick<
  Settings,
  "defaultPrice4h" | "defaultPriceOvernight" | "defaultPrice24h"
>;
