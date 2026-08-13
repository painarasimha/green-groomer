import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";

/**
 * Applies db/schema.sql to the database in DATABASE_URL.
 * Run with:  npm run db:setup   (loads .env.local via --env-file)
 */
const url = process.env.DATABASE_URL;
if (!url || !url.startsWith("postgres")) {
  console.error("✗ DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}

const sql = neon(url);
const file = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");

// Strip comment lines, then split into individual statements.
const statements = file
  .split("\n")
  .filter((line) => !line.trim().startsWith("--"))
  .join("\n")
  .split(";")
  .map((s) => s.trim())
  .filter(Boolean);

console.log(`Applying ${statements.length} statements…`);
for (const stmt of statements) {
  await sql.query(stmt);
}

const tables = await sql`
  select table_name from information_schema.tables
  where table_schema = 'public' order by table_name
`;
console.log("✓ Done. Tables:", tables.map((t) => t.table_name).join(", "));
