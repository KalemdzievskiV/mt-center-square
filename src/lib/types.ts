import type {
  RoomModel,
  RoomImageModel,
  RoomPriceTierModel,
  DefaultPriceTierModel,
  SettingsModel,
} from "@/generated/prisma/models";

export type Room = RoomModel;
export type RoomImage = RoomImageModel;
export type RoomPriceTier = RoomPriceTierModel;
export type DefaultPriceTier = DefaultPriceTierModel;
export type Settings = SettingsModel;

export type RoomWithImages = Room & {
  images: RoomImage[];
  priceTiers: RoomPriceTier[];
};
