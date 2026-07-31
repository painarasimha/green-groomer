/**
 * Hand-written types mirroring supabase/schema.sql. If you later run
 * `supabase gen types typescript`, you can replace this file with the output.
 */

export type Profile = {
  id: string;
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
};

type Row<T> = T;
type Insert<T> = Partial<T>;
type Update<T> = Partial<T>;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Row<Profile>;
        Insert: Insert<Profile>;
        Update: Update<Profile>;
      };
      pets: {
        Row: Row<Pet>;
        Insert: Insert<Pet> & { name: string; owner_id: string };
        Update: Update<Pet>;
      };
      bookings: {
        Row: Row<Booking>;
        Insert: Insert<Booking> & {
          owner_id: string;
          booking_date: string;
          start_time: string;
        };
        Update: Update<Booking>;
      };
      booking_pets: {
        Row: Row<BookingPet>;
        Insert: Insert<BookingPet> & { booking_id: string; pet_id: string };
        Update: Update<BookingPet>;
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
  };
};
