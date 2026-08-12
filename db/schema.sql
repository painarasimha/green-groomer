-- ============================================================================
--  ARB Grooming App — Neon (Postgres) schema
--  Run this once against your Neon database:
--    Neon Console -> your project -> SQL Editor -> paste -> Run.
--  Access control lives in the app's server code (there is no row-level
--  security here — every query filters by the signed-in user / admin flag).
-- ============================================================================

-- ---------- Users (auth + profile in one table) -----------------------------

create table if not exists users (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,          -- stored lowercased by the app
  password_hash text not null,                 -- scrypt: "salt:hash"
  full_name     text,
  phone         text,
  address       text,
  is_admin      boolean not null default false,
  created_at    timestamptz not null default now()
);

-- ---------- Pets ------------------------------------------------------------

create table if not exists pets (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references users (id) on delete cascade,
  name        text not null,
  photo_url   text,
  breed       text,
  age         text,
  diet        text,
  medications text,
  notes       text,
  created_at  timestamptz not null default now()
);
create index if not exists pets_owner_id_idx on pets (owner_id);

-- ---------- Bookings --------------------------------------------------------

create table if not exists bookings (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references users (id) on delete cascade,
  booking_date date not null,
  start_time   time not null,
  pickup       boolean not null default false,
  status       text not null default 'confirmed',
  created_at   timestamptz not null default now(),
  -- One booking per slot (client requirement).
  constraint bookings_slot_unique unique (booking_date, start_time)
);
create index if not exists bookings_owner_id_idx on bookings (owner_id);
create index if not exists bookings_date_idx on bookings (booking_date);

-- ---------- Booking ↔ pets (per-pet grooming note) --------------------------

create table if not exists booking_pets (
  id         uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings (id) on delete cascade,
  pet_id     uuid not null references pets (id) on delete cascade,
  note       text,
  constraint booking_pets_unique unique (booking_id, pet_id)
);
create index if not exists booking_pets_booking_id_idx on booking_pets (booking_id);

-- ---------- Make an account an admin (run after signing up) -----------------
--   update users set is_admin = true where email = 'you@example.com';
