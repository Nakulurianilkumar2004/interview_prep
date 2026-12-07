// One-time migration from the old "career readiness" schema to the new
// placement-prep schema. Run from the project root:
//
//   node --env-file=.env.local scripts/migrate-redesign.mjs --yes
//
// What it does:
//   1. Refuses to run unless a backup exists in .db-backup/ and --yes is passed.
//   2. Drops every table except `users`, and every enum except user_role and
//      auth_provider (all of the old modules' data — it is in the backup).
//   3. Adds the 'google' value to auth_provider.
//   4. Creates the new tables from scripts/redesign-schema.sql.
//
// `users` is never touched, so existing accounts and password hashes survive.
// Why not `drizzle-kit push`: it asks interactive rename questions for every
// changed enum, which can't be answered in a non-interactive shell.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { neon } from "@neondatabase/serverless";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Run with: node --env-file=.env.local scripts/migrate-redesign.mjs --yes");
  process.exit(1);
}

const backupDir = join(root, ".db-backup");
const backups = existsSync(backupDir) ? readdirSync(backupDir).filter((f) => f.endsWith(".json")) : [];
if (backups.length === 0) {
  console.error("No backup found in .db-backup/ — refusing to drop tables without one.");
  process.exit(1);
}
if (!process.argv.includes("--yes")) {
  console.error(`This DROPS all tables except users (backup: .db-backup/${backups.at(-1)}).`);
  console.error("Re-run with --yes to proceed.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

const usersBefore = (await sql.query("select count(*)::int as n from users"))[0].n;

const tables = (
  await sql.query(
    "select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' and table_name <> 'users'",
  )
).map((r) => r.table_name);
for (const t of tables) await sql.query(`DROP TABLE IF EXISTS "${t}" CASCADE`);

const enums = (
  await sql.query(
    "select typname from pg_type where typtype = 'e' and typnamespace = 'public'::regnamespace and typname not in ('user_role', 'auth_provider')",
  )
).map((r) => r.typname);
for (const e of enums) await sql.query(`DROP TYPE IF EXISTS "${e}" CASCADE`);

await sql.query("ALTER TYPE auth_provider ADD VALUE IF NOT EXISTS 'google'");

const statements = readFileSync(join(here, "redesign-schema.sql"), "utf8")
  .split("--> statement-breakpoint")
  .map((s) => s.replace(/^--.*$/gm, "").trim())
  .filter(Boolean);
for (const statement of statements) await sql.query(statement);

const usersAfter = (await sql.query("select count(*)::int as n from users"))[0].n;
console.log(`Dropped ${tables.length} tables and ${enums.length} enums.`);
console.log(`Created ${statements.length} objects from redesign-schema.sql.`);
console.log(`Users before/after: ${usersBefore} / ${usersAfter}`);
if (usersBefore !== usersAfter) process.exit(1);
