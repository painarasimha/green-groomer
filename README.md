# ARB Grooming App

A full online booking web app for a pet grooming salon. Customers sign up, build
profiles for themselves and their pets, and book grooming appointments against a
real-time, capacity-aware calendar. Salon staff manage the day's appointments in
an admin portal.

Built with **Next.js 16** (App Router, TypeScript), **Tailwind CSS v4**,
**shadcn/ui** (Base UI), **Neon** (serverless Postgres), custom email/password
auth, and **Cloudflare R2** for pet photos. Designed to deploy on **Vercel**.

> No payment gateway and no email/SMS notifications — intentionally out of scope.

---

## Features

**Customers**
- Email/password sign-up & login (custom auth: scrypt-hashed passwords + a signed
  JWT session cookie — no third-party auth service)
- Owner profile (name, phone, address — address is used for pickups)
- Multiple pet profiles with photo, breed, age, diet, medications, health notes
- Book Now flow: select one or more pets → pick a date & time from real-time
  availability (booked slots grey out) → pickup/drop-off toggle → per-pet notes
- View upcoming & past bookings

**Salon admin** (any account with `is_admin = true`)
- "Hello, {name}" dashboard with today's bookings in a grid
- Booking detail: pets in the booking, the per-pet grooming note for that visit,
  each pet's stored profile (diet/meds/health), and the owner's contact + address

---

## Architecture notes

- **Database:** Neon (Postgres) via the `@neondatabase/serverless` HTTP driver —
  ideal for Vercel serverless. All DB access is server-only (Server Components +
  Server Actions in `src/app/actions/`).
- **Access control is in code.** There is no row-level security; every query
  filters by the signed-in user, and admin queries check `is_admin` server-side.
- **Auth:** passwords hashed with Node's built-in scrypt (`src/lib/password.ts`),
  session is a `jose`-signed JWT in an httpOnly cookie (`src/lib/session.ts`). The
  Next.js 16 `proxy.ts` (renamed middleware, Node runtime) gates protected routes.
- **Photos:** the browser uploads straight to Cloudflare R2 via a short-lived
  presigned URL minted by the server (`src/app/actions/storage.ts`); only the
  resulting public URL is stored in Neon.

---

## Preview mode (no setup needed)

Without a `DATABASE_URL` the app runs in **preview mode**: every page renders with
sample data so you can review the design, but sign-in and data actions are
disabled (a banner explains this). Just run the dev server and browse.

---

## Deploy on Vercel (recommended path)

### 1. Push this repo to GitHub and import it into Vercel
[vercel.com/new](https://vercel.com/new) → import the repo. Don't deploy yet — add
the integrations and env vars first (or redeploy after).

### 2. Add Neon (database)
In your Vercel project: **Storage → Create Database → Neon** (or connect an
existing Neon project). Vercel injects **`DATABASE_URL`** automatically.

Then create the tables: open the **Neon Console → SQL Editor**, paste the contents
of [`db/schema.sql`](db/schema.sql), and **Run**.

### 3. Add Cloudflare R2 (pet photos)
In the Cloudflare dashboard → **R2**:
1. **Create a bucket** (e.g. `arb-grooming`).
2. **Enable public access:** bucket → Settings → Public access → allow the
   **r2.dev** subdomain (or connect a custom domain). Copy that public base URL.
3. **Create an API token:** R2 → Manage API Tokens → Create → **Object Read & Write**.
   Note the **Access Key ID** and **Secret Access Key**.
4. **Add a CORS policy** to the bucket (Settings → CORS) so the browser can PUT:
   ```json
   [
     {
       "AllowedOrigins": ["http://localhost:3000", "https://YOUR-APP.vercel.app"],
       "AllowedMethods": ["PUT", "GET"],
       "AllowedHeaders": ["*"]
     }
   ]
   ```
5. Add these env vars (Vercel **Settings → Environment Variables**, and your local
   `.env.local`):
   - `R2_ACCOUNT_ID` — your Cloudflare account id
   - `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` — from the API token
   - `R2_BUCKET` — the bucket name
   - `R2_PUBLIC_BASE_URL` — the public r2.dev URL (or custom domain), no trailing slash

> Photos are optional — skip this and the app works fine; pets just show a paw
> placeholder until R2 is configured.

### 4. Add the auth secret
In Vercel env vars, add **`AUTH_SECRET`** — a long random string. Generate one:

```bash
openssl rand -base64 32
```

### 5. Deploy
Trigger a deploy (or redeploy). Then create your admin: sign up in the app, and in
the Neon SQL Editor run (use your email):

```sql
update users set is_admin = true where email = 'you@example.com';
```

Log out and back in — the **Admin** link appears in the header.

---

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000. For local dev, get a `DATABASE_URL` from the Neon
Console ("Connect"), and run [`db/schema.sql`](db/schema.sql) against it once.

Other commands:

```bash
npm run build   # production build
npm start       # run the production build
```

---

## Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Vercel Neon integration / Neon Console | Postgres connection |
| `AUTH_SECRET` | you generate it | signs session cookies |
| `R2_ACCOUNT_ID` | Cloudflare dashboard | pet-photo uploads |
| `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | R2 API token | pet-photo uploads |
| `R2_BUCKET` | your R2 bucket name | pet-photo uploads |
| `R2_PUBLIC_BASE_URL` | R2 public URL / custom domain | serving pet photos |

---

## Replace the placeholders (client details)

All business-specific content is isolated for easy swapping:

- **[`src/lib/salon-config.ts`](src/lib/salon-config.ts)** — salon name, tagline,
  phone, email, address, opening-hours label, and the booking availability config
  (open days, open/close hours, slot length, how far ahead bookings are allowed).
- **[`src/app/page.tsx`](src/app/page.tsx)** — landing-page copy and the sample
  services/prices.

Search the codebase for `TODO(client)` to find every spot that needs real info.

---

## Notes

- **One booking per slot.** Enforced by a DB unique constraint on
  `(booking_date, start_time)`; the calendar greys out taken slots. To allow more
  than one appointment per slot later, drop that constraint and adjust the check.
- The design spec lives in
  [`docs/superpowers/specs/`](docs/superpowers/specs/).
