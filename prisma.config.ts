import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, env } from "prisma/config";

const rootDir = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(rootDir, ".env") });

export default defineConfig({
  schema: resolve(rootDir, "prisma/schema.prisma"),
  migrations: { path: resolve(rootDir, "prisma/migrations") },
  datasource: { url: env("DATABASE_URL") }
});
