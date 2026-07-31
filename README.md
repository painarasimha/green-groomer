# ARB Grooming App

A full online booking web app for a pet grooming salon. Customers sign up, build
profiles for themselves and their pets, and book grooming appointments against a
real-time, capacity-aware calendar. Salon staff manage the day's appointments in
an admin portal.

Built with **Next.js 16** (App Router, TypeScript), **Tailwind CSS v4**,
**shadcn/ui** (Base UI), and **Supabase** (Auth + Postgres + Storage).

> No payment gateway and no email/SMS notifications — intentionally out of scope.

---

## Features

**Customers**
- Email/password sign-up & login
- Owner profile (name, phone, address — address is used for pickups)
- Multiple pet profiles with photo, breed, age, diet, medications, health notes
- Book Now flow: select one or more pets → pick a date & time from real-time
  availability (booked slots grey out) → pickup/drop-off toggle → per-pet notes
- View upcoming & past bookings

**Salon admin** (any account flagged `is_admin`)
- "Hello, {name}" dashboard with today's bookings in a grid
- Booking detail: pets in the booking, the per-pet grooming note for that visit,
  each pet's stored profile (diet/meds/health), and the owner's contact + address

---

## Preview mode (no setup needed)

Without Supabase keys the app runs in **preview mode**: every page renders with
sample data so you can review the design, but sign-in and data actions are
disabled (a banner explains this). Just run the dev server (below) and browse.

---

## Going live — Supabase setup

### 1. Create a Supabase project
Go to [supabase.com](https://supabase.com), create a free project.

### 2. Create the database schema
In the Supabase dashboard: **SQL Editor → New query → paste the contents of
[`supabase/schema.sql`](supabase/schema.sql) → Run.**
This creates all tables, row-level-security policies, the pet-photos storage
bucket, and a trigger that auto-creates a profile on signup.

### 3. Turn off email confirmation
Because there are no email notifications, let customers log in immediately:
**Authentication → Sign In / Providers → Email → turn OFF "Confirm email".**

### 4. Add your keys
Copy your project URL and anon key from **Settings → API** into `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
```

### 5. Make yourself an admin
Sign up in the app first, then run this in the Supabase SQL Editor (use your
email):

```sql
update public.profiles set is_admin = true
where id = (select id from auth.users where email = 'you@example.com');
```

Log out and back in — the **Admin** link appears in the header.

---

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Other commands:

```bash
npm run build   # production build
npm start       # run the production build
```

---

## Replace the placeholders (client details)

All business-specific content is isolated for easy swapping:

- **[`src/lib/salon-config.ts`](src/lib/salon-config.ts)** — salon name, tagline,
  phone, email, address, opening-hours label, and the booking availability config
  (open days, open/close hours, slot length, how far ahead bookings are allowed).
- **[`src/app/page.tsx`](src/app/page.tsx)** — landing-page copy and the sample
  services/prices (search for `TODO(client)`).

Search the codebase for `TODO(client)` to find every spot that needs real info.

---

## Notes

- **One booking per slot.** Enforced by a DB unique constraint on
  `(booking_date, start_time)`; the calendar greys out taken slots. To allow more
  than one appointment per slot later, drop that constraint and adjust the
  availability check.
- **Pet photos** are stored in the public `pet-photos` Supabase Storage bucket,
  each under the owner's `{user_id}/` folder.
- **Auth/session** uses `@supabase/ssr` with a Next.js 16 `proxy.ts` (the renamed
  middleware, Node runtime) that refreshes sessions and gates protected routes.

The design spec lives in
[`docs/superpowers/specs/`](docs/superpowers/specs/).
