import { redirect } from "next/navigation";
import { sql, isDbConfigured } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import type { User } from "@/lib/types";

/** The signed-in user (or null). Resolves the session cookie against the DB. */
export async function getCurrentUser(): Promise<User | null> {
  if (!isDbConfigured()) return null;
  const userId = await getSessionUserId();
  if (!userId) return null;

  const rows = (await sql`
    select id, email, full_name, phone, address, is_admin, created_at
    from users where id = ${userId}
  `) as User[];
  return rows[0] ?? null;
}

/** Require a signed-in user; redirect to /login otherwise. */
export async function requireUser(next?: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  }
  return user;
}

/** Require an admin; redirect non-admins to their dashboard. */
export async function requireAdmin(): Promise<User> {
  const user = await requireUser("/admin");
  if (!user.is_admin) {
    redirect("/dashboard");
  }
  return user;
}
