import Link from "next/link";
import { CalendarPlus, Plus, PawPrint, ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getMyPets, getMyBookings } from "@/lib/data";
import { isPast } from "@/lib/format";
import { PetCard } from "@/components/pet-card";
import { BookingCard } from "@/components/booking-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function DashboardPage() {
  const [user, pets, bookings] = await Promise.all([
    getCurrentUser(),
    getMyPets(),
    getMyBookings(),
  ]);

  const firstName = (user?.full_name || "there").split(" ")[0];
  const upcoming = bookings
    .filter((b) => !isPast(b.booking_date, b.start_time))
    .slice(-3)
    .reverse();

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="paw-field overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-secondary/50 via-background to-accent/20 p-8 sm:p-10">
        <h1 className="max-w-xl font-heading text-3xl font-bold sm:text-4xl">
          Hello, {firstName}! 🐾
        </h1>
        <p className="mt-2 max-w-lg text-muted-foreground">
          Ready to pamper your pet? Book a grooming session in just a few taps.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            size="lg"
            className="gap-1.5 rounded-full"
            render={<Link href="/book" />}
          >
            <CalendarPlus className="h-5 w-5" /> Book Now
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="gap-1.5 rounded-full bg-background/60"
            render={<Link href="/pets/new" />}
          >
            <Plus className="h-5 w-5" /> Add a pet
          </Button>
        </div>
      </section>

      {/* Upcoming bookings */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-xl font-semibold">
            Upcoming appointments
          </h2>
          <Link
            href="/bookings"
            className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {upcoming.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {upcoming.map((b) => (
              <BookingCard key={b.id} booking={b} />
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-center justify-center gap-3 border-dashed py-12 text-center">
            <p className="text-muted-foreground">No upcoming appointments yet.</p>
            <Button className="gap-1.5 rounded-full" render={<Link href="/book" />}>
              <CalendarPlus className="h-4 w-4" /> Book a session
            </Button>
          </Card>
        )}
      </section>

      {/* Pets */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-heading text-xl font-semibold">My pets</h2>
          <Link
            href="/pets"
            className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Manage <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {pets.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pets.slice(0, 3).map((pet) => (
              <PetCard key={pet.id} pet={pet} />
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-center justify-center gap-3 border-dashed py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <PawPrint className="h-7 w-7" />
            </span>
            <p className="text-muted-foreground">
              Add your pet to get started with booking.
            </p>
            <Button className="gap-1.5 rounded-full" render={<Link href="/pets/new" />}>
              <Plus className="h-4 w-4" /> Add a pet
            </Button>
          </Card>
        )}
      </section>
    </div>
  );
}
