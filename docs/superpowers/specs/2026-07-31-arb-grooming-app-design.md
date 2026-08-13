# ARB Grooming App — Design Spec

**Date:** 2026-07-31
**Status:** Approved (verbally, in brainstorming). Built as v0 autonomously per client request.
**Client:** A pet grooming salon (real paying client). Real branding/hours/prices to be supplied after v0.

---

## 1. Purpose

A full online booking web app for a pet grooming salon. The salon shares the link when
customers call; customers sign up, build a profile for themselves and their pets, and book
grooming appointments against a real-time, capacity-aware calendar. Salon staff manage the
day's appointments through an admin portal.

**Out of scope (explicitly excluded by client):** payment gateway, email/SMS notifications.

## 2. Stack

- **Next.js 16** (App Router, TypeScript) — note Next 16 breaking changes: async `cookies()`,
  `middleware` → `proxy.ts` (Node runtime), Turbopack default, `params`/`searchParams` are Promises.
- **Tailwind CSS v4** + **shadcn/ui** (Base UI primitives).
- **Neon** (serverless Postgres) via `@neondatabase/serverless`, deployed on **Vercel**.
- **Custom auth**: scrypt-hashed passwords + a `jose`-signed JWT session cookie.
- **Cloudflare R2** for pet-photo storage (browser uploads via a server-minted
  presigned URL; public URL stored in DB). Uses `aws4fetch` to sign.
- Supporting libs: `date-fns`, `lucide-react`.

> **Migration note (2026-08-12):** originally built on Supabase (Auth + Postgres +
> Storage). Migrated to Neon + custom auth at the client's request so the whole app
> deploys on Vercel. Photo storage is Cloudflare R2 (the client picked R2 over
> Cloudinary). Consequences: all DB writes moved into Server Actions
> (`src/app/actions/`), and ownership/admin access checks moved into server code
> (Supabase row-level security is gone).

## 3. Data model (Postgres)

**profiles** (1:1 with `auth.users`)
- `id` uuid PK → `auth.users.id` (cascade delete)
- `full_name` text, `phone` text, `address` text
- `is_admin` boolean default false  ← unlocks admin portal
- `created_at` timestamptz

**pets** (many per owner)
- `id` uuid PK, `owner_id` → profiles (cascade)
- `name` (required), `photo_url`, `breed`, `age`, `diet`, `medications`, `notes`
- `created_at`

**bookings** (many per owner)
- `id` uuid PK, `owner_id` → profiles (cascade)
- `booking_date` date, `start_time` time
- `pickup` boolean default false  ← on = groomer picks up; off = customer drops off
- `status` text default 'confirmed'
- `created_at`
- **UNIQUE (booking_date, start_time)** ← enforces one-booking-per-slot at the DB level

**booking_pets** (join; per-pet note lives here)
- `id` uuid PK, `booking_id` → bookings (cascade), `pet_id` → pets (cascade)
- `note` text  ← grooming note specific to *this* pet in *this* booking
- UNIQUE (booking_id, pet_id)

### RLS
- Owners can CRUD only their own rows across all tables.
- Admins (via `is_admin()` SECURITY DEFINER helper, to avoid profiles-policy recursion) can
  read everything.
- Storage bucket `pet-photos`: public read; authenticated users write only within their own
  `{user_id}/` folder.
- `handle_new_user()` trigger creates a `profiles` row automatically on signup.

## 4. Slot / availability logic

- Config in `src/lib/salon-config.ts` (PLACEHOLDER values to be replaced with real ones):
  salon name, open days, open/close time, slot length (minutes).
- For a chosen date, generate candidate slots from config, then query existing bookings for
  that date and mark taken slots unavailable (greyed out). One booking per slot.
- The DB unique constraint is the source of truth; the UI check is the friendly layer. If two
  users race for the same slot, the second insert fails and we show a "slot just got taken"
  message and refresh availability.

## 5. Routes & flows

**Public**
- `/` — salon landing page (marketing, placeholder salon info, Book Now CTA → login/app)
- `/login`, `/signup` — email/password auth

**Customer (authenticated)**
- `/dashboard` — greeting, their pets at a glance, upcoming bookings, prominent **Book Now**
- `/profile` — owner profile (name, phone, address)
- `/pets`, `/pets/new`, `/pets/[id]` — pet CRUD with photo upload
- `/book` — booking flow: select pet(s) → real-time calendar (date + slot) → pickup toggle →
  per-pet notes → confirm
- `/bookings` — customer's own bookings

**Admin (`is_admin` only)**
- `/admin` — "Hello, {name}" + subheading, then today's bookings grid
- `/admin/bookings/[id]` — detail: pets in booking, per-pet grooming notes, pickup flag,
  each pet's stored profile info (diet/meds/health), then an **owner section** (name, phone,
  address) for contact/pickup

## 6. Auth & session

- `@supabase/ssr`: browser client, server client (async `cookies()`), and a `proxy.ts`
  session refresher (Node runtime) that also gates protected routes.
- README instructs disabling "Confirm email" in Supabase so customers can log in immediately
  (no email notifications, per scope).

## 7. Design language — "pet-friendly, subtle, welcoming"

- **Palette:** warm cream base, soft coral/peach primary, sage-green accent; muted, never loud.
- **Shape:** generous rounding, soft shadows, airy spacing.
- **Type:** rounded friendly sans for headings (Quicksand), clean sans for body (Nunito Sans).
- **Touches:** sparing paw/bone motifs, gentle micro-interactions. Professional, not childish.
- Light theme primary. (Dark mode not required for v0.)

## 8. Placeholders to replace after v0

Salon name/logo, real hours & days, slot length, services/prices (if shown), contact details,
address. All isolated in `src/lib/salon-config.ts` and the landing page, clearly commented.

## 9. Non-goals / YAGNI

No payments, no notifications, no dark mode, no multi-location, no groomer-assignment,
no per-slot capacity > 1 (client chose one-booking-per-slot; trivially bumped later).
