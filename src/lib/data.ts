import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Booking, BookingPet, Pet, Profile } from "@/lib/supabase/types";

/** All pets belonging to the current user, newest first. */
export async function getMyPets(): Promise<Pet[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("pets")
    .select("*")
    .order("created_at", { ascending: true });
  return data ?? [];
}

/** A single pet owned by the current user (RLS enforced). */
export async function getPet(id: string): Promise<Pet | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("pets")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return data ?? null;
}

export type BookingWithPets = Booking & {
  booking_pets: (BookingPet & { pets: Pet | null })[];
};

/** Current user's bookings, most recent first. */
export async function getMyBookings(): Promise<BookingWithPets[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("bookings")
    .select("*, booking_pets(*, pets(*))")
    .order("booking_date", { ascending: false })
    .order("start_time", { ascending: false });
  return (data as BookingWithPets[]) ?? [];
}

/** Booked start-times for a given date (used to grey out taken slots). */
export async function getBookedTimes(date: string): Promise<string[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("bookings")
    .select("start_time")
    .eq("booking_date", date);
  return (data ?? []).map((r) => (r.start_time as string).slice(0, 5));
}

// ---------- Admin ----------

export type AdminBooking = BookingWithPets & { profiles: Profile | null };

/** All bookings for a specific date, with owner + pets (admin only via RLS). */
export async function getAdminBookingsForDate(
  date: string,
): Promise<AdminBooking[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("bookings")
    .select("*, profiles(*), booking_pets(*, pets(*))")
    .eq("booking_date", date)
    .order("start_time", { ascending: true });
  return (data as AdminBooking[]) ?? [];
}

/** A single booking with full detail (admin only via RLS). */
export async function getAdminBooking(id: string): Promise<AdminBooking | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("bookings")
    .select("*, profiles(*), booking_pets(*, pets(*))")
    .eq("id", id)
    .maybeSingle();
  return (data as AdminBooking) ?? null;
}
