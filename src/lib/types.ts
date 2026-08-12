/** Types mirroring supabase → Neon schema (see supabase-removed; schema in db/schema.sql). */

export type User = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  is_admin: boolean;
  created_at: string;
};

export type Pet = {
  id: string;
  owner_id: string;
  name: string;
  photo_url: string | null;
  breed: string | null;
  age: string | null;
  diet: string | null;
  medications: string | null;
  notes: string | null;
  created_at: string;
};

export type Booking = {
  id: string;
  owner_id: string;
  booking_date: string; // YYYY-MM-DD
  start_time: string; // HH:MM:SS
  pickup: boolean;
  status: string;
  created_at: string;
};

export type BookingPet = {
  id: string;
  booking_id: string;
  pet_id: string;
  note: string | null;
  pet: Pet | null;
};

/** A booking with its pets (+ per-pet note) attached. */
export type BookingWithPets = Booking & {
  pets: BookingPet[];
};

/** Admin view: a booking with pets and the owner's contact details. */
export type AdminBooking = BookingWithPets & {
  owner: User | null;
};
