import Link from "next/link";
import { CalendarPlus, CalendarX2 } from "lucide-react";
import { BookingCard } from "@/components/booking-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getMyBookings } from "@/lib/data";
import { isPast } from "@/lib/format";

export default async function BookingsPage() {
  const bookings = await getMyBookings();
  const upcoming = bookings.filter((b) => !isPast(b.booking_date, b.start_time));
  const past = bookings.filter((b) => isPast(b.booking_date, b.start_time));

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My bookings</h1>
          <p className="mt-1 text-muted-foreground">
            Your grooming appointments, past and upcoming.
          </p>
        </div>
        <Button className="gap-1.5" render={<Link href="/book" />}>
          <CalendarPlus className="h-4 w-4" /> Book Now
        </Button>
      </div>

      {bookings.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 border-dashed py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <CalendarX2 className="h-8 w-8" />
          </span>
          <h2 className="font-heading text-lg font-semibold">No bookings yet</h2>
          <p className="max-w-sm text-muted-foreground">
            When you book a grooming session, it&apos;ll show up here.
          </p>
          <Button className="mt-2 gap-1.5" render={<Link href="/book" />}>
            <CalendarPlus className="h-4 w-4" /> Book your first session
          </Button>
        </Card>
      ) : (
        <>
          {upcoming.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-heading text-lg font-semibold">Upcoming</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {upcoming.map((b) => (
                  <BookingCard key={b.id} booking={b} />
                ))}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-heading text-lg font-semibold text-muted-foreground">
                Past
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {past.map((b) => (
                  <BookingCard key={b.id} booking={b} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
