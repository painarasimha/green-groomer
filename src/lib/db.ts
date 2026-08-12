import { neon } from "@neondatabase/serverless";

/**
 * Neon (Postgres) connection over HTTP — ideal for Vercel serverless/server
 * actions. `DATABASE_URL` is set automatically by Vercel's Neon integration, or
 * you can paste your Neon connection string into `.env.local` locally.
 *
 * SERVER-ONLY. Never import this from a Client Component — all DB access goes
 * through Server Components and Server Actions.
 */
const DATABASE_URL = process.env.DATABASE_URL ?? "";

/**
 * True only when a real Neon connection string is present. When false, the app
 * runs in "preview" mode: the UI renders with sample data so you can see the
 * design, but auth and data actions are disabled. Fill in DATABASE_URL to go live.
 */
export function isDbConfigured(): boolean {
  return DATABASE_URL.startsWith("postgres");
}

/**
 * Tagged-template SQL client. Usage:
 *   const rows = await sql`select * from users where id = ${id}`;
 * Values are always sent as parameters (safe from injection).
 */
export const sql = neon(
  DATABASE_URL || "postgresql://user:pass@localhost/placeholder",
);
