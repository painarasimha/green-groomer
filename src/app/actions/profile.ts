"use server";

import { revalidatePath } from "next/cache";
import { sql, isDbConfigured } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import type { ActionResult } from "@/app/actions/auth";

export async function updateProfileAction(input: {
  fullName: string;
  phone: string;
  address: string;
}): Promise<ActionResult> {
  if (!isDbConfigured()) {
    return { ok: false, error: "Database not connected." };
  }
  const userId = await getSessionUserId();
  if (!userId) return { ok: false, error: "Please log in again." };

  await sql`
    update users
    set full_name = ${input.fullName.trim() || null},
        phone = ${input.phone.trim() || null},
        address = ${input.address.trim() || null}
    where id = ${userId}
  `;

  revalidatePath("/dashboard");
  revalidatePath("/profile");
  return { ok: true };
}
