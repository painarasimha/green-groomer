import { CalendarCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getAdminBookingsForDate } from "@/lib/data";
import type { AdminBooking } from "@/lib/types";
import { isDbConfigured } from "@/lib/db";
import { toDateKey, formatDateLong } from "@/lib/format";
import { AdminBookingCard } from "@/components/admin-booking-card";
import { AdminDateNav } from "@/components/admin-date-nav";
import { Card } from "@/components/ui/card";

/** Validate a ?date=YYYY-MM-DD param; fall back to today if missing/invalid. */
function resolveDateKey(raw: string | undefined): string {
  if (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const d = new Date(`${raw}T00:00:00`);
    if (!Number.isNaN(d.getTime())) return raw;
  }
  return toDateKey(new Date());
}

// Sample bookings so the admin grid is viewable in preview mode (no Supabase).
function previewBookings(dateKey: string): AdminBooking[] {
  const mk = (
    id: string,
    time: string,
    owner: string,
    pickup: boolean,
    pets: string[],
  ): AdminBooking => ({
    id,
    owner_id: owner,
    booking_date: dateKey,
    start_time: time,
    pickup,
    status: "confirmed",
    created_at: "",
    owner: {
      id: owner,
      email: "customer@example.com",
      full_name: owner,
      phone: "+91 90000 00000",
      address: "123 Placeholder Street",
      is_admin: false,
      created_at: "",
    },
    pets: pets.map((name, i) => ({
      id: `${id}-${i}`,
      booking_id: id,
      pet_id: `${id}-pet-${i}`,
      note: null,
      pet: {
        id: `${id}-pet-${i}`,
        owner_id: owner,
        name,
        photo_url: null,
        breed: "Mixed",
        age: "2 years",
        diet: null,
        medications: null,
        notes: null,
        created_at: "",
      },
    })),
  });
  return [
    mk("p1", "10:00:00", "Aarav Sharma", true, ["Bruno"]),
    mk("p2", "12:00:00", "Meera Iyer", false, ["Luna", "Coco"]),
    mk("p3", "15:00:00", "Rohan Gupta", false, ["Max"]),
  ];
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { date } = await searchParams;
  const dateKey = resolveDateKey(date);
  const isToday = dateKey === toDateKey(new Date());
  const configured = isDbConfigured();

  const [user, bookings] = await Promise.all([
    getCurrentUser(),
    configured
      ? getAdminBookingsForDate(dateKey)
      : Promise.resolve(previewBookings(dateKey)),
  ]);

  const firstName = (user?.full_name || "there").split(" ")[0];
  const petCount = bookings.reduce((n, b) => n + b.pets.length, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">Hello, {firstName} 👋</h1>
        <p className="mt-1 text-muted-foreground">
          Pick a date to see the day&apos;s grooming sessions and plan ahead.
        </p>
      </div>

      <AdminDateNav date={dateKey} />

      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-heading text-xl font-semibold">
          {isToday ? "Today" : formatDateLong(dateKey)}
        </h2>
        {bookings.length > 0 && (
          <p className="text-sm text-muted-foreground">
            {bookings.length} booking{bookings.length === 1 ? "" : "s"} ·{" "}
            {petCount} pet{petCount === 1 ? "" : "s"}
          </p>
        )}
      </div>

      {bookings.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 border-dashed py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <CalendarCheck className="h-8 w-8" />
          </span>
          <h2 className="font-heading text-lg font-semibold">
            No bookings for this day
          </h2>
          <p className="max-w-sm text-muted-foreground">
            Bookings for {formatDateLong(dateKey)} will appear here.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bookings.map((b) => (
            <AdminBookingCard key={b.id} booking={b} />
          ))}
        </div>
      )}
    </div>
  );
}
