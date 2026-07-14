-- gen_random_uuid() is built into PostgreSQL 13+; this keeps the backfill working
-- on older servers too. Harmless where the function already exists in core.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- CreateTable
CREATE TABLE "RoomPriceTier" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "guests" INTEGER NOT NULL,
    "price4h" INTEGER,
    "priceOvernight" INTEGER,
    "price24h" INTEGER,

    CONSTRAINT "RoomPriceTier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DefaultPriceTier" (
    "id" TEXT NOT NULL,
    "guests" INTEGER NOT NULL,
    "price4h" INTEGER NOT NULL,
    "priceOvernight" INTEGER NOT NULL,
    "price24h" INTEGER NOT NULL,

    CONSTRAINT "DefaultPriceTier_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RoomPriceTier_roomId_idx" ON "RoomPriceTier"("roomId");

-- CreateIndex
CREATE UNIQUE INDEX "RoomPriceTier_roomId_guests_key" ON "RoomPriceTier"("roomId", "guests");

-- CreateIndex
CREATE UNIQUE INDEX "DefaultPriceTier_guests_key" ON "DefaultPriceTier"("guests");

-- AddForeignKey
ALTER TABLE "RoomPriceTier" ADD CONSTRAINT "RoomPriceTier_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- Data backfill. Runs BEFORE the old flat price columns are dropped so their
-- values carry over. After this, the public site looks identical to before.
-- ---------------------------------------------------------------------------

-- Reproduce today's single flat default rate at every guest count from 1 up to
-- the largest room capacity, so every room's guest range resolves a price.
-- COALESCE falls back to the original schema defaults if the Settings row is
-- somehow missing, guaranteeing at least the guests = 1 tier is created.
INSERT INTO "DefaultPriceTier" ("id", "guests", "price4h", "priceOvernight", "price24h")
SELECT
    gen_random_uuid()::text,
    g,
    COALESCE((SELECT "defaultPrice4h" FROM "Settings" WHERE "id" = 1), 1200),
    COALESCE((SELECT "defaultPriceOvernight" FROM "Settings" WHERE "id" = 1), 1500),
    COALESCE((SELECT "defaultPrice24h" FROM "Settings" WHERE "id" = 1), 1800)
FROM generate_series(1, GREATEST((SELECT COALESCE(MAX("capacity"), 1) FROM "Room"), 1)) AS g;

-- Preserve each room's existing per-room overrides. Only rooms that actually
-- overrode a price get tier rows (one per guest count up to capacity); the
-- original NULLs are kept so a partially-overridden room still inherits the
-- untouched durations from DefaultPriceTier. Rooms with no override get no rows
-- and inherit the defaults entirely.
INSERT INTO "RoomPriceTier" ("id", "roomId", "guests", "price4h", "priceOvernight", "price24h")
SELECT
    gen_random_uuid()::text,
    r."id",
    g,
    r."price4h",
    r."priceOvernight",
    r."price24h"
FROM "Room" r
CROSS JOIN generate_series(1, r."capacity") AS g
WHERE r."price4h" IS NOT NULL
   OR r."priceOvernight" IS NOT NULL
   OR r."price24h" IS NOT NULL;

-- ---------------------------------------------------------------------------
-- Drop the now-migrated flat price columns.
-- ---------------------------------------------------------------------------

-- AlterTable
ALTER TABLE "Settings" DROP COLUMN "defaultPrice4h",
DROP COLUMN "defaultPriceOvernight",
DROP COLUMN "defaultPrice24h";

-- AlterTable
ALTER TABLE "Room" DROP COLUMN "price4h",
DROP COLUMN "priceOvernight",
DROP COLUMN "price24h";
