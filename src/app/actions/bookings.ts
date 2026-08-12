"use server";

import { revalidatePath } from "next/cache";
import { sql, isDbConfigured } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";
import type { ActionResult } from "@/app/actions/auth";

/** Booked start-times ("HH:MM") for a date — client calls this to refresh the grid. */
export async function getAvailabilityAction(date: string): Promise<string[]> {
  if (!isDbConfigured()) return [];
  const userId = await getSessionUserId();
  if (!userId) return [];
  const rows = (await sql`
    select to_char(start_time, 'HH24:MI') as t from bookings
    where booking_date = ${date}
  `) as { t: string }[];
  return rows.map((r) => r.t);
}

export type BookingInput = {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  pickup: boolean;
  pets: { petId: string; note: string | null }[];
};

export async function createBookingAction(
  input: BookingInput,
): Promise<ActionResult & { slotTaken?: boolean }> {
  if (!isDbConfigured()) return { ok: false, error: "Database not connected." };
  const userId = await getSessionUserId();
  if (!userId) return { ok: false, error: "Please log in again." };

  const petIds = input.pets.map((p) => p.petId);
  if (petIds.length === 0) {
    return { ok: false, error: "Select at least one pet." };
  }
  if (!input.date || !input.time) {
    return { ok: false, error: "Pick a date and time." };
  }

  // Ownership check: every selected pet must belong to this user.
  const owned = (await sql`
    select id from pets where owner_id = ${userId} and id = any(${petIds}::uuid[])
  `) as { id: string }[];
  if (owned.length !== petIds.length) {
    return { ok: false, error: "Invalid pet selection." };
  }

  // Create the booking (unique constraint guards against slot races).
  let bookingId: string;
  try {
    const rows = (await sql`
      insert into bookings (owner_id, booking_date, start_time, pickup)
      values (${userId}, ${input.date}, ${input.time}, ${input.pickup})
      returning id
    `) as { id: string }[];
    bookingId = rows[0].id;
  } catch (err) {
    if ((err as { code?: string })?.code === "23505") {
      return {
        ok: false,
        slotTaken: true,
        error: "That slot was just taken. Please pick another time.",
      };
    }
    return { ok: false, error: "Could not create booking." };
  }

  // Attach pets with their per-pet notes.
  try {
    for (const p of input.pets) {
      await sql`
        insert into booking_pets (booking_id, pet_id, note)
        values (${bookingId}, ${p.petId}, ${p.note?.trim() || null})
      `;
    }
  } catch {
    // Roll back the booking so we don't leave an empty one.
    await sql`delete from bookings where id = ${bookingId}`;
    return { ok: false, error: "Could not attach pets to the booking." };
  }

  revalidatePath("/bookings");
  revalidatePath("/dashboard");
  return { ok: true };
}
