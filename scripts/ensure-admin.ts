/**
 * First-boot bootstrap, safe to run on every deploy.
 *
 * Creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD only when no
 * admin exists yet, so rotating those env vars never silently resets a
 * password the owner has since changed in the panel. It also guarantees the
 * settings singleton exists with the agreed default rate card.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  const existing = await prisma.adminUser.count();
  if (existing > 0) {
    console.log(`admin bootstrap: ${existing} account(s) already exist, skipping`);
    return;
  }

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.warn(
      "admin bootstrap: no admin exists and ADMIN_EMAIL/ADMIN_PASSWORD are unset. " +
        "Set them and redeploy to create the first account.",
    );
    return;
  }

  await prisma.adminUser.create({
    data: {
      email: email.trim().toLowerCase(),
      passwordHash: await bcrypt.hash(password, 12),
    },
  });
  console.log(`admin bootstrap: created ${email}`);
}

main()
  .catch((error) => {
    console.error("admin bootstrap failed:", error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
