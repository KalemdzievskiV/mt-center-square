import "dotenv/config";
import path from "node:path";
import { defineConfig } from "prisma/config";

// `prisma generate` needs no database, but a `datasource.url` built with
// `env("DATABASE_URL")` throws when the variable is absent — which is exactly
// the case inside the Docker build. Attach the datasource only when it exists;
// the migrate/introspect commands that do require it run at deploy time, when
// Railway has injected the variable.
const url = process.env.DATABASE_URL;

export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  migrations: {
    path: path.join("prisma", "migrations"),
    seed: "tsx prisma/seed.ts",
  },
  ...(url ? { datasource: { url } } : {}),
});
