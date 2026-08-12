import { sql, isDbConfigured } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getSessionUserId } from "@/lib/session";
import type { Pet, BookingWithPets, AdminBooking } from "@/lib/types";

/**
 * All data access is server-only and scoped to the signed-in user (there is no
 * row-level security in Neon — ownership is enforced here in code). Date/time
 * columns are cast to text so the shapes stay plain strings. In the tagged
 * template, `${...}` values are always sent as parameters (injection-safe); the
 * rest of each query is static SQL.
 */

/** All pets belonging to the current user, oldest first. */
export async function getMyPets(): Promise<Pet[]> {
  const userId = await getSessionUserId();
  if (!isDbConfigured() || !userId) return [];
  return (await sql`
    select id, owner_id, name, photo_url, breed, age, diet, medications, notes,
           created_at::text as created_at
    from pets
    where owner_id = ${userId}
    order by created_at asc
  `) as Pet[];
}

/** A single pet owned by the current user. */
export async function getPet(id: string): Promise<Pet | null> {
  const userId = await getSessionUserId();
  if (!isDbConfigured() || !userId) return null;
  const rows = (await sql`
    select id, owner_id, name, photo_url, breed, age, diet, medications, notes,
           created_at::text as created_at
    from pets
    where id = ${id} and owner_id = ${userId}
  `) as Pet[];
  return rows[0] ?? null;
}

/** Current user's bookings (with pets), most recent first. */
export async function getMyBookings(): Promise<BookingWithPets[]> {
  const userId = await getSessionUserId();
  if (!isDbConfigured() || !userId) return [];
  return (await sql`
    select
      b.id, b.owner_id,
      to_char(b.booking_date, 'YYYY-MM-DD') as booking_date,
      to_char(b.start_time, 'HH24:MI:SS') as start_time,
      b.pickup, b.status, b.created_at::text as created_at,
      coalesce((
        select json_agg(json_build_object(
          'id', bp.id, 'booking_id', bp.booking_id, 'pet_id', bp.pet_id, 'note', bp.note,
          'pet', (select row_to_json(pp) from (
                    select id, owner_id, name, photo_url, breed, age, diet,
                           medications, notes, created_at::text as created_at
                    from pets where id = bp.pet_id) pp)
        ) order by bp.id)
        from booking_pets bp where bp.booking_id = b.id
      ), '[]'::json) as pets
    from bookings b
    where b.owner_id = ${userId}
    order by b.booking_date desc, b.start_time desc
  `) as BookingWithPets[];
}

/** Booked start-times ("HH:MM") for a date — used to grey out taken slots. */
export async function getBookedTimes(date: string): Promise<string[]> {
  if (!isDbConfigured()) return [];
  const rows = (await sql`
    select to_char(start_time, 'HH24:MI') as t from bookings
    where booking_date = ${date}
  `) as { t: string }[];
  return rows.map((r) => r.t);
}

// ---------- Admin (verifies admin in code) ----------

/** All bookings for a date, with pets + owner (admin only). */
export async function getAdminBookingsForDate(
  date: string,
): Promise<AdminBooking[]> {
  const user = await getCurrentUser();
  if (!isDbConfigured() || !user?.is_admin) return [];
  return (await sql`
    select
      b.id, b.owner_id,
      to_char(b.booking_date, 'YYYY-MM-DD') as booking_date,
      to_char(b.start_time, 'HH24:MI:SS') as start_time,
      b.pickup, b.status, b.created_at::text as created_at,
      (select row_to_json(uu) from (
         select id, email, full_name, phone, address, is_admin,
                created_at::text as created_at
         from users where id = b.owner_id) uu) as owner,
      coalesce((
        select json_agg(json_build_object(
          'id', bp.id, 'booking_id', bp.booking_id, 'pet_id', bp.pet_id, 'note', bp.note,
          'pet', (select row_to_json(pp) from (
                    select id, owner_id, name, photo_url, breed, age, diet,
                           medications, notes, created_at::text as created_at
                    from pets where id = bp.pet_id) pp)
        ) order by bp.id)
        from booking_pets bp where bp.booking_id = b.id
      ), '[]'::json) as pets
    from bookings b
    where b.booking_date = ${date}
    order by b.start_time asc
  `) as AdminBooking[];
}

/** A single booking with full detail (admin only). */
export async function getAdminBooking(id: string): Promise<AdminBooking | null> {
  const user = await getCurrentUser();
  if (!isDbConfigured() || !user?.is_admin) return null;
  const rows = (await sql`
    select
      b.id, b.owner_id,
      to_char(b.booking_date, 'YYYY-MM-DD') as booking_date,
      to_char(b.start_time, 'HH24:MI:SS') as start_time,
      b.pickup, b.status, b.created_at::text as created_at,
      (select row_to_json(uu) from (
         select id, email, full_name, phone, address, is_admin,
                created_at::text as created_at
         from users where id = b.owner_id) uu) as owner,
      coalesce((
        select json_agg(json_build_object(
          'id', bp.id, 'booking_id', bp.booking_id, 'pet_id', bp.pet_id, 'note', bp.note,
          'pet', (select row_to_json(pp) from (
                    select id, owner_id, name, photo_url, breed, age, diet,
                           medications, notes, created_at::text as created_at
                    from pets where id = bp.pet_id) pp)
        ) order by bp.id)
        from booking_pets bp where bp.booking_id = b.id
      ), '[]'::json) as pets
    from bookings b
    where b.id = ${id}
  `) as AdminBooking[];
  return rows[0] ?? null;
}
