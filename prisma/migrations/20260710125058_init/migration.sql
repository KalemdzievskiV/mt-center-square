-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "defaultPrice4h" INTEGER NOT NULL DEFAULT 1200,
    "defaultPriceOvernight" INTEGER NOT NULL DEFAULT 1500,
    "defaultPrice24h" INTEGER NOT NULL DEFAULT 1800,
    "phone" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "addressMk" TEXT NOT NULL DEFAULT 'Кеј 13-ти Ноември, Скопје',
    "addressEn" TEXT NOT NULL DEFAULT 'Kej 13-ti Noemvri, Skopje',
    "facebookUrl" TEXT NOT NULL DEFAULT 'https://www.facebook.com/mtcentersquare',
    "instagramUrl" TEXT NOT NULL DEFAULT 'https://www.instagram.com/mt_center_square/',
    "mapEmbedUrl" TEXT NOT NULL DEFAULT '',
    "heroTitleMk" TEXT NOT NULL DEFAULT 'MT Center Square',
    "heroTitleEn" TEXT NOT NULL DEFAULT 'MT Center Square',
    "heroSubMk" TEXT NOT NULL DEFAULT 'Апартмани во срцето на Скопје',
    "heroSubEn" TEXT NOT NULL DEFAULT 'Apartments in the heart of Skopje',
    "aboutMk" TEXT NOT NULL DEFAULT '',
    "aboutEn" TEXT NOT NULL DEFAULT '',
    "checkIn" TEXT NOT NULL DEFAULT '15:00',
    "checkOut" TEXT NOT NULL DEFAULT '11:00',
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Room" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "nameMk" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "descMk" TEXT NOT NULL DEFAULT '',
    "descEn" TEXT NOT NULL DEFAULT '',
    "capacity" INTEGER NOT NULL DEFAULT 2,
    "sizeM2" INTEGER,
    "amenities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "price4h" INTEGER,
    "priceOvernight" INTEGER,
    "price24h" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Room_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoomImage" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "alt" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isCover" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RoomImage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Room_slug_key" ON "Room"("slug");

-- CreateIndex
CREATE INDEX "Room_published_sortOrder_idx" ON "Room"("published", "sortOrder");

-- CreateIndex
CREATE INDEX "RoomImage_roomId_sortOrder_idx" ON "RoomImage"("roomId", "sortOrder");

-- AddForeignKey
ALTER TABLE "RoomImage" ADD CONSTRAINT "RoomImage_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE CASCADE ON UPDATE CASCADE;
