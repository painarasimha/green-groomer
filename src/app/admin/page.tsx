import { CalendarCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getAdminBookingsForDate } from "@/lib/data";
import type { AdminBooking } from "@/lib/types";
import { isDbConfigured } from "@/lib/db";
import { toDateKey, formatDateLong } from "@/lib/format";
import { AdminBookingCard } from "@/components/admin-booking-card";
import { Card } from "@/components/ui/card";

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

export default async function AdminDashboardPage() {
  const today = new Date();
  const dateKey = toDateKey(today);
  const configured = isDbConfigured();

  const [user, bookings] = await Promise.all([
    getCurrentUser(),
    configured
      ? getAdminBookingsForDate(dateKey)
      : Promise.resolve(previewBookings(dateKey)),
  ]);

  const firstName = (user?.full_name || "there").split(" ")[0];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold">Hello, {firstName} 👋</h1>
        <p className="mt-1 text-muted-foreground">
          Here are today&apos;s grooming sessions — {formatDateLong(dateKey)}.
        </p>
      </div>

      {bookings.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 border-dashed py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <CalendarCheck className="h-8 w-8" />
          </span>
          <h2 className="font-heading text-lg font-semibold">
            No bookings for today
          </h2>
          <p className="max-w-sm text-muted-foreground">
            When customers book for today, their appointments appear here.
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
