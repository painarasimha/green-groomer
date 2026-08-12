"use server";

import { sql, isDbConfigured } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession } from "@/lib/session";

export type ActionResult = { ok: boolean; error?: string };

const NOT_CONFIGURED = "Database not connected. Add DATABASE_URL to go live.";

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function signUpAction(input: {
  email: string;
  password: string;
  fullName: string;
}): Promise<ActionResult> {
  if (!isDbConfigured()) return { ok: false, error: NOT_CONFIGURED };

  const email = normalizeEmail(input.email);
  const password = input.password;
  const fullName = input.fullName.trim();

  if (!email || !password) {
    return { ok: false, error: "Email and password are required." };
  }
  if (password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters." };
  }

  const existing = (await sql`select id from users where email = ${email}`) as {
    id: string;
  }[];
  if (existing.length > 0) {
    return { ok: false, error: "That email is already registered. Try logging in." };
  }

  const password_hash = hashPassword(password);
  const rows = (await sql`
    insert into users (email, password_hash, full_name)
    values (${email}, ${password_hash}, ${fullName || null})
    returning id
  `) as { id: string }[];

  await createSession(rows[0].id);
  return { ok: true };
}

export async function signInAction(input: {
  email: string;
  password: string;
}): Promise<ActionResult> {
  if (!isDbConfigured()) return { ok: false, error: NOT_CONFIGURED };

  const email = normalizeEmail(input.email);

  const rows = (await sql`
    select id, password_hash from users where email = ${email}
  `) as { id: string; password_hash: string }[];

  const user = rows[0];
  if (!user || !verifyPassword(input.password, user.password_hash)) {
    return { ok: false, error: "Invalid email or password." };
  }

  await createSession(user.id);
  return { ok: true };
}

export async function signOutAction(): Promise<void> {
  await destroySession();
}
