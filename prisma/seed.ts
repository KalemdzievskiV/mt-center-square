import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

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
    price24h: 2200,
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
    price4h: 1600,
    priceOvernight: 2000,
    price24h: 2600,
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
  console.log("✔ settings row ready (4h 1200 / overnight 1500 / 24h 1800 MKD)");

  for (const room of SAMPLE_ROOMS) {
    await prisma.room.upsert({
      where: { slug: room.slug },
      update: {},
      create: room,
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
