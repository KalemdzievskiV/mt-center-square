import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { env } from "./env";

// Cached on globalThis so hot reloads in dev reuse one connection pool.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function instance(): PrismaClient {
  globalForPrisma.prisma ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.databaseUrl }),
  });
  return globalForPrisma.prisma;
}

/**
 * Lazily constructed Prisma client.
 *
 * Constructing it eagerly would read DATABASE_URL at *module load*, and
 * `next build` imports every route module to collect its metadata — so the
 * Docker image could not be built without a live database. This proxy defers
 * construction to the first property access, i.e. the first query.
 */
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = instance();
    const value = Reflect.get(client, property, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
