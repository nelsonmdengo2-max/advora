// scripts/build-migrate.mjs
// Runs `prisma migrate deploy` during the build (Vercel runs `npm run build`)
// with resilient DIRECT_URL resolution so a missing variable never breaks the
// deployment silently:
//
//   1. DIRECT_URL                (documented in .env.example — the correct value)
//   2. DATABASE_URL_UNPOOLED     (auto-provided by the Neon Vercel integration)
//   3. DATABASE_URL              (last resort)
//
// Resolution order of values: `.env.local` > `.env` > process environment.
// On Vercel there is no .env file in the repo, so Vercel's injected variables
// are used as-is. Locally this protects the build from unrelated DATABASE_URL
// values exported by the surrounding environment (e.g. sandbox defaults).
//
// Migrations are skipped cleanly when SKIP_MIGRATIONS=1 is set, and the build
// fails loudly (non-zero exit) when the database cannot actually be reached —
// a broken DB config must never be mistaken for a healthy deployment.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

function parseEnvFile(filePath) {
  if (!existsSync(filePath)) return {};
  const vars = {};
  for (const rawLine of readFileSync(filePath, "utf8").split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    vars[match[1]] = value;
  }
  return vars;
}

const fileVars = {
  ...parseEnvFile(resolve(process.cwd(), ".env")),
  ...parseEnvFile(resolve(process.cwd(), ".env.local")),
};
const env = { ...process.env, ...fileVars };

if (env.SKIP_MIGRATIONS === "1") {
  console.log("[build-migrate] SKIP_MIGRATIONS=1 — skipping migrations.");
  process.exit(0);
}

const directUrl = env.DIRECT_URL || env.DATABASE_URL_UNPOOLED || env.DATABASE_URL;

if (!directUrl) {
  console.error(
    "[build-migrate] No DIRECT_URL, DATABASE_URL_UNPOOLED or DATABASE_URL found.\n" +
      "               Set DATABASE_URL (and ideally DIRECT_URL, non-pooled) in the\n" +
      "               deployment environment, or set SKIP_MIGRATIONS=1 to skip."
  );
  process.exit(1);
}

if (!env.DIRECT_URL) {
  const source = env.DATABASE_URL_UNPOOLED ? "DATABASE_URL_UNPOOLED" : "DATABASE_URL";
  console.log(
    `[build-migrate] DIRECT_URL is not set — falling back to ${source} for migrations.\n` +
      "                Recommended: set DIRECT_URL to the non-pooled connection string\n" +
      "                (Neon/Supabase endpoint without the pooler, e.g. port 5432)."
  );
}

const result = spawnSync("npx", ["--yes", "prisma", "migrate", "deploy"], {
  env: { ...env, DIRECT_URL: directUrl },
  stdio: "inherit",
  shell: process.platform === "win32",
});

if (result.status !== 0) {
  console.error(
    "[build-migrate] prisma migrate deploy failed. Check that the database\n" +
      "               connection URL is reachable from the build environment and\n" +
      "               that DIRECT_URL points to a non-pooled endpoint."
  );
  process.exit(result.status ?? 1);
}
