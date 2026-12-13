const { PrismaClient } = require("@prisma/client");
const { execFileSync } = require("node:child_process");

const migrationName = "20261213000400_post_approval_workflow";
const prisma = new PrismaClient();

async function main() {
  const table = await prisma.$queryRaw`SELECT to_regclass('public._prisma_migrations')::text AS name`;
  if (!table[0]?.name) return;
  const rows = await prisma.$queryRaw`
    SELECT "migration_name", "finished_at", "rolled_back_at"
    FROM "_prisma_migrations"
    WHERE "migration_name" = ${migrationName}
    ORDER BY "started_at" DESC
    LIMIT 1
  `;
  const failed = rows[0] && rows[0].finished_at === null && rows[0].rolled_back_at === null;
  if (failed) {
    console.log("Recovering previously failed migration before retrying it.");
    execFileSync("./node_modules/.bin/prisma", ["migrate", "resolve", "--rolled-back", migrationName], { stdio: "inherit" });
  }
}

main()
  .catch((error) => {
    console.error("Migration recovery check failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
