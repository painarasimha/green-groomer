"use server";

import { revalidatePath } from "next/cache";
import { sql, isDbConfigured } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import type { ActionResult } from "@/app/actions/auth";

export type PetInput = {
  name: string;
  photoUrl: string | null;
  breed: string | null;
  age: string | null;
  diet: string | null;
  medications: string | null;
  notes: string | null;
};

function clean(v: string | null): string | null {
  const t = v?.trim();
  return t ? t : null;
}

export async function createPetAction(input: PetInput): Promise<ActionResult> {
  if (!isDbConfigured()) return { ok: false, error: "Database not connected." };
  const userId = await getSessionUserId();
  if (!userId) return { ok: false, error: "Please log in again." };
  if (!input.name.trim()) return { ok: false, error: "Pet name is required." };

  await sql`
    insert into pets (owner_id, name, photo_url, breed, age, diet, medications, notes)
    values (${userId}, ${input.name.trim()}, ${input.photoUrl}, ${clean(input.breed)},
            ${clean(input.age)}, ${clean(input.diet)}, ${clean(input.medications)},
            ${clean(input.notes)})
  `;

  revalidatePath("/pets");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updatePetAction(
  id: string,
  input: PetInput,
): Promise<ActionResult> {
  if (!isDbConfigured()) return { ok: false, error: "Database not connected." };
  const userId = await getSessionUserId();
  if (!userId) return { ok: false, error: "Please log in again." };
  if (!input.name.trim()) return { ok: false, error: "Pet name is required." };

  // owner_id in the WHERE clause enforces ownership.
  const rows = (await sql`
    update pets set
      name = ${input.name.trim()},
      photo_url = ${input.photoUrl},
      breed = ${clean(input.breed)},
      age = ${clean(input.age)},
      diet = ${clean(input.diet)},
      medications = ${clean(input.medications)},
      notes = ${clean(input.notes)}
    where id = ${id} and owner_id = ${userId}
    returning id
  `) as { id: string }[];

  if (rows.length === 0) return { ok: false, error: "Pet not found." };

  revalidatePath("/pets");
  revalidatePath(`/pets/${id}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deletePetAction(id: string): Promise<ActionResult> {
  if (!isDbConfigured()) return { ok: false, error: "Database not connected." };
  const userId = await getSessionUserId();
  if (!userId) return { ok: false, error: "Please log in again." };

  await sql`delete from pets where id = ${id} and owner_id = ${userId}`;

  revalidatePath("/pets");
  revalidatePath("/dashboard");
  return { ok: true };
}
