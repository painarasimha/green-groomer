import { CalendarDays, Clock, Truck, Home, PawPrint } from "lucide-react";
import type { BookingWithPets } from "@/lib/data";
import { formatStoredTime } from "@/lib/salon-config";
import { formatDateLong, isPast } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function BookingCard({ booking }: { booking: BookingWithPets }) {
  const petNames = booking.booking_pets
    .map((bp) => bp.pets?.name)
    .filter(Boolean) as string[];
  const past = isPast(booking.booking_date, booking.start_time);

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2 font-heading text-lg font-semibold">
          <CalendarDays className="h-5 w-5 text-primary" />
          {formatDateLong(booking.booking_date)}
        </div>
        <Badge variant={past ? "outline" : "secondary"}>
          {past ? "Completed" : "Upcoming"}
        </Badge>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Clock className="h-4 w-4" /> {formatStoredTime(booking.start_time)}
        </span>
        <span className="flex items-center gap-1.5">
          {booking.pickup ? (
            <>
              <Truck className="h-4 w-4" /> Groomer pickup
            </>
          ) : (
            <>
              <Home className="h-4 w-4" /> Drop-off at salon
            </>
          )}
        </span>
        <span className="flex items-center gap-1.5">
          <PawPrint className="h-4 w-4" />
          {petNames.length ? petNames.join(", ") : "Pet"}
        </span>
      </div>
    </Card>
  );
}
