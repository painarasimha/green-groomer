-- ============================================================================
--  ARB Grooming App — database schema
--  Run this once in your Supabase project: SQL Editor -> paste -> Run.
--  Safe to re-run (idempotent where practical).
-- ============================================================================

-- ---------- Tables ----------------------------------------------------------

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  phone       text,
  address     text,
  is_admin    boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists public.pets (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles (id) on delete cascade,
  name        text not null,
  photo_url   text,
  breed       text,
  age         text,
  diet        text,
  medications text,
  notes       text,
  created_at  timestamptz not null default now()
);
create index if not exists pets_owner_id_idx on public.pets (owner_id);

create table if not exists public.bookings (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null references public.profiles (id) on delete cascade,
  booking_date date not null,
  start_time   time not null,
  pickup       boolean not null default false,
  status       text not null default 'confirmed',
  created_at   timestamptz not null default now(),
  -- One booking per slot (client requirement).
  constraint bookings_slot_unique unique (booking_date, start_time)
);
create index if not exists bookings_owner_id_idx on public.bookings (owner_id);
create index if not exists bookings_date_idx on public.bookings (booking_date);

create table if not exists public.booking_pets (
  id         uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  pet_id     uuid not null references public.pets (id) on delete cascade,
  note       text,
  constraint booking_pets_unique unique (booking_id, pet_id)
);
create index if not exists booking_pets_booking_id_idx on public.booking_pets (booking_id);

-- ---------- Admin helper (SECURITY DEFINER avoids RLS recursion) -------------

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

-- ---------- New-user trigger: auto-create a profile row ----------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Row Level Security ----------------------------------------------

alter table public.profiles     enable row level security;
alter table public.pets         enable row level security;
alter table public.bookings     enable row level security;
alter table public.booking_pets enable row level security;

-- profiles: owner reads/updates own; admin reads all.
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- pets: owner full CRUD on own; admin reads all.
drop policy if exists "pets_select_own_or_admin" on public.pets;
create policy "pets_select_own_or_admin" on public.pets
  for select using (owner_id = auth.uid() or public.is_admin());

drop policy if exists "pets_insert_own" on public.pets;
create policy "pets_insert_own" on public.pets
  for insert with check (owner_id = auth.uid());

drop policy if exists "pets_update_own" on public.pets;
create policy "pets_update_own" on public.pets
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "pets_delete_own" on public.pets;
create policy "pets_delete_own" on public.pets
  for delete using (owner_id = auth.uid());

-- bookings: owner full CRUD on own; admin reads + updates (e.g. status).
drop policy if exists "bookings_select_own_or_admin" on public.bookings;
create policy "bookings_select_own_or_admin" on public.bookings
  for select using (owner_id = auth.uid() or public.is_admin());

drop policy if exists "bookings_insert_own" on public.bookings;
create policy "bookings_insert_own" on public.bookings
  for insert with check (owner_id = auth.uid());

drop policy if exists "bookings_update_own_or_admin" on public.bookings;
create policy "bookings_update_own_or_admin" on public.bookings
  for update using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());

drop policy if exists "bookings_delete_own" on public.bookings;
create policy "bookings_delete_own" on public.bookings
  for delete using (owner_id = auth.uid());

-- booking_pets: access follows the parent booking; admin reads all.
drop policy if exists "booking_pets_select" on public.booking_pets;
create policy "booking_pets_select" on public.booking_pets
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.owner_id = auth.uid()
    )
  );

drop policy if exists "booking_pets_insert_own" on public.booking_pets;
create policy "booking_pets_insert_own" on public.booking_pets
  for insert with check (
    exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.owner_id = auth.uid()
    )
  );

drop policy if exists "booking_pets_delete_own" on public.booking_pets;
create policy "booking_pets_delete_own" on public.booking_pets
  for delete using (
    exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.owner_id = auth.uid()
    )
  );

-- ---------- Storage: pet photos ---------------------------------------------

insert into storage.buckets (id, name, public)
values ('pet-photos', 'pet-photos', true)
on conflict (id) do nothing;

-- Public read of pet photos.
drop policy if exists "pet_photos_public_read" on storage.objects;
create policy "pet_photos_public_read" on storage.objects
  for select using (bucket_id = 'pet-photos');

-- Authenticated users can write/update/delete only inside their own {uid}/ folder.
drop policy if exists "pet_photos_insert_own" on storage.objects;
create policy "pet_photos_insert_own" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'pet-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "pet_photos_update_own" on storage.objects;
create policy "pet_photos_update_own" on storage.objects
  for update to authenticated using (
    bucket_id = 'pet-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "pet_photos_delete_own" on storage.objects;
create policy "pet_photos_delete_own" on storage.objects
  for delete to authenticated using (
    bucket_id = 'pet-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------- Make yourself an admin (run after signing up) --------------------
--   update public.profiles set is_admin = true where id = (
--     select id from auth.users where email = 'you@example.com'
--   );
