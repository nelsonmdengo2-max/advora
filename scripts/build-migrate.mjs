// scripts/build-migrate.mjs
// Runs `prisma migrate deploy` during the build (Vercel runs `npm run build`)
// with resilient direct-connection URL resolution so a missing variable never
// breaks the deployment silently:
//
//   1. DIRECT_URL                (traditional Prisma convention)
//   2. DATABASE_URL_UNPOOLED     (auto-provided by the Neon Vercel integration;
//                                 also the variable referenced by the schema)
//   3. DATABASE_URL              (last resort)
//
// The name of the variable referenced by `directUrl` in prisma/schema.prisma
// is detected automatically and the resolved value is injected under that
// name, so the schema can reference either variable safely.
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

// Detect which environment variable the schema's `directUrl` references.
const schemaPath = resolve(process.cwd(), "prisma/schema.prisma");
let directEnvName = "DIRECT_URL";
if (existsSync(schemaPath)) {
  const schemaText = readFileSync(schemaPath, "utf8");
  const match = schemaText.match(
    /directUrl\s*=\s*env\(\s*["']([A-Za-z_][A-Za-z0-9_]*)["']\s*\)/
  );
  if (match) directEnvName = match[1];
}

const directUrl = env.DIRECT_URL || env.DATABASE_URL_UNPOOLED || env.DATABASE_URL;

if (!directUrl) {
  console.error(
    "[build-migrate] No DIRECT_URL, DATABASE_URL_UNPOOLED or DATABASE_URL found.\n" +
      "               Set DATABASE_URL (and ideally a non-pooled URL) in the\n" +
      "               deployment environment, or set SKIP_MIGRATIONS=1 to skip."
  );
  process.exit(1);
}

if (!env[directEnvName]) {
  const source = env.DIRECT_URL
    ? "DIRECT_URL"
    : env.DATABASE_URL_UNPOOLED
      ? "DATABASE_URL_UNPOOLED"
      : "DATABASE_URL";
  console.log(
    `[build-migrate] ${directEnvName} (referenced by the schema) is not set — ` +
      `falling back to ${source} for migrations.\n` +
      "                Recommended: set it to the non-pooled connection string\n" +
      "                (Neon/Supabase endpoint without the pooler, e.g. port 5432)."
  );
}

// Opt-in database repair helpers. Both are explicit and must be enabled via
// environment variables so a build can never silently destroy data.
function prismaDbExecute(sql) {
  const res = spawnSync(
    "npx",
    ["--yes", "prisma", "db", "execute", "--url", directUrl, "--stdin"],
    {
      env: { ...env, [directEnvName]: directUrl },
      input: sql,
      stdio: ["pipe", "inherit", "inherit"],
      shell: process.platform === "win32",
    }
  );
  if (res.status !== 0) {
    console.error("[build-migrate] prisma db execute failed.");
    process.exit(res.status ?? 1);
  }
}

if (env.RESET_DB === "1") {
  console.log(
    "[build-migrate] RESET_DB=1 — DROPPING the public schema (all tables,\n" +
      "                types and migration history) and recreating it empty.\n" +
      "                Only use this on databases where losing data is acceptable\n" +
      "                (e.g. a preview database stuck in a half-migrated state).\n" +
      "                Remove the RESET_DB variable after this deploy succeeds."
  );
  prismaDbExecute("DROP SCHEMA IF EXISTS public CASCADE;\nCREATE SCHEMA public;");
} else if (env.REPAIR_MIGRATIONS === "1") {
  // Clear failed-migration bookkeeping (rows with finished_at IS NULL) so
  // prisma migrate deploy stops refusing with P3009 and re-applies the
  // migrations — which are fully idempotent and safe to re-run.
  console.log(
    "[build-migrate] REPAIR_MIGRATIONS=1 — clearing failed migration\n" +
      "                bookkeeping entries so pending migrations can re-apply."
  );
  prismaDbExecute(
    'DELETE FROM "_prisma_migrations" WHERE finished_at IS NULL;'
  );
}

function runMigrateDeploy() {
  const res = spawnSync("npx", ["--yes", "prisma", "migrate", "deploy"], {
    env: { ...env, [directEnvName]: directUrl },
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  if (res.stdout) process.stdout.write(res.stdout);
  if (res.stderr) process.stderr.write(res.stderr);
  return res;
}

const deploy = runMigrateDeploy();

// P3009 means the database still holds bookkeeping records from earlier
// failed migration attempts. Because every migration in this project is
// fully idempotent, the documented remedy (prisma migrate resolve
// --rolled-back, then re-deploy) is safe to apply automatically: only failed
// rows are touched, no data is modified, and the schema is genuinely
// re-applied and verified by the successful deploy that follows.
if (deploy.status !== 0 && env.NO_AUTO_REPAIR !== "1") {
  const combined = `${deploy.stdout || ""}${deploy.stderr || ""}`;
  if (combined.includes("P3009")) {
    const failedNames = [
      ...new Set(
        [...combined.matchAll(/The `([^`]+)` migration started .*? failed/g)].map(
          (m) => m[1]
        )
      ),
    ];
    if (failedNames.length > 0) {
      console.log(
        `[build-migrate] P3009 detected — failed migration bookkeeping found for: ${failedNames.join(", ")}.\n` +
          "                Auto-repair: marking them as rolled-back via the documented\n" +
          "                `prisma migrate resolve --rolled-back` remedy and re-applying.\n" +
          "                (Set NO_AUTO_REPAIR=1 to disable this behaviour.)"
      );
      let resolveFailed = false;
      for (const name of failedNames) {
        const r = spawnSync(
          "npx",
          ["--yes", "prisma", "migrate", "resolve", "--rolled-back", name],
          {
            env: { ...env, [directEnvName]: directUrl },
            stdio: "inherit",
            shell: process.platform === "win32",
          }
        );
        if (r.status !== 0) {
          console.error(
            `[build-migrate] Could not resolve migration ${name}. Run manually:\n` +
              `               npx prisma migrate resolve --rolled-back ${name}`
          );
          resolveFailed = true;
        }
      }
      if (!resolveFailed) {
        const retry = runMigrateDeploy();
        if (retry.status === 0) {
          console.log(
            "[build-migrate] Auto-repair succeeded — schema fully applied."
          );
          process.exit(0);
        }
        console.error(
          "[build-migrate] Migration still failing after auto-repair. See the\n" +
            "               prisma output above for the root cause."
        );
        process.exit(retry.status ?? 1);
      }
      process.exit(1);
    }
  }
}

if (deploy.status !== 0) {
  console.error(
    "[build-migrate] prisma migrate deploy failed. Check that the database\n" +
      "               connection URL is reachable from the build environment and\n" +
      "               that DIRECT_URL points to a non-pooled endpoint."
  );
  process.exit(deploy.status ?? 1);
}
