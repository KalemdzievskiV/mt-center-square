import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

/** Site-wide default rate card, one row per number of guests. */
const DEFAULT_TIERS = [
  { guests: 1, price4h: 1000, priceOvernight: 1300, price24h: 1600 },
  { guests: 2, price4h: 1200, priceOvernight: 1500, price24h: 1800 },
  { guests: 3, price4h: 1400, priceOvernight: 1700, price24h: 2100 },
  { guests: 4, price4h: 1600, priceOvernight: 2000, price24h: 2500 },
];

const SAMPLE_ROOMS = [
  {
    slug: "standard-apartment",
    sortOrder: 1,
    nameMk: "Стандарден апартман",
    nameEn: "Standard Apartment",
    descMk:
      "Удобен апартман со сопствена тераса, клима уред и телевизор со рамен екран. Идеален за кратки престои во центарот на Скопје.",
    descEn:
      "A comfortable apartment with a private terrace, air conditioning and a flat-screen TV. Ideal for short stays in the centre of Skopje.",
    capacity: 2,
    sizeM2: 28,
    amenities: ["wifi", "ac", "tv", "terrace", "privateBathroom"],
    // No price tiers: inherits the site defaults at every guest count.
    priceTiers: [],
  },
  {
    slug: "deluxe-apartment",
    sortOrder: 2,
    nameMk: "Делукс апартман",
    nameEn: "Deluxe Apartment",
    descMk:
      "Простран апартман со целосно опремена кујна и одвоен дневен простор. Погледот гледа кон кејот на Вардар.",
    descEn:
      "A spacious apartment with a fully equipped kitchen and a separate living area, overlooking the Vardar embankment.",
    capacity: 3,
    sizeM2: 42,
    amenities: ["wifi", "ac", "tv", "kitchen", "terrace", "privateBathroom"],
    // Overrides only the 24h price for 3 guests; the rest inherit the defaults.
    priceTiers: [
      { guests: 3, price4h: null, priceOvernight: null, price24h: 2200 },
    ],
  },
  {
    slug: "family-suite",
    sortOrder: 3,
    nameMk: "Семеен апартман",
    nameEn: "Family Suite",
    descMk:
      "Најголемата единица во објектот, со две спални соби и кујна. Погоден за семејства и подолги престои.",
    descEn:
      "The largest unit on the property, with two bedrooms and a kitchen. Suited to families and longer stays.",
    capacity: 4,
    sizeM2: 58,
    amenities: [
      "wifi",
      "ac",
      "tv",
      "kitchen",
      "terrace",
      "privateBathroom",
      "parking",
    ],
    priceTiers: [
      { guests: 4, price4h: 1600, priceOvernight: 2000, price24h: 2600 },
    ],
  },
];

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD must be set to seed the admin account.",
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: { email, passwordHash },
  });
  console.log(`✔ admin user ready: ${email}`);

  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });
  console.log("✔ settings row ready");

  for (const tier of DEFAULT_TIERS) {
    await prisma.defaultPriceTier.upsert({
      where: { guests: tier.guests },
      update: {},
      create: tier,
    });
  }
  console.log(`✔ ${DEFAULT_TIERS.length} default price tiers ready`);

  for (const { priceTiers, ...room } of SAMPLE_ROOMS) {
    await prisma.room.upsert({
      where: { slug: room.slug },
      update: {},
      create: { ...room, priceTiers: { create: priceTiers } },
    });
  }
  console.log(`✔ ${SAMPLE_ROOMS.length} sample rooms ready`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
