import Link from "next/link";
import { Clock, Truck, Home, PawPrint, User } from "lucide-react";
import type { AdminBooking } from "@/lib/data";
import { formatStoredTime } from "@/lib/salon-config";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function AdminBookingCard({ booking }: { booking: AdminBooking }) {
  const petNames = booking.booking_pets
    .map((bp) => bp.pets?.name)
    .filter(Boolean) as string[];

  return (
    <Link href={`/admin/bookings/${booking.id}`} className="block">
      <Card className="h-full gap-0 p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-heading text-lg font-bold">
            <Clock className="h-4 w-4 text-primary" />
            {formatStoredTime(booking.start_time)}
          </span>
          <Badge variant={booking.pickup ? "default" : "secondary"} className="gap-1">
            {booking.pickup ? (
              <>
                <Truck className="h-3 w-3" /> Pickup
              </>
            ) : (
              <>
                <Home className="h-3 w-3" /> Drop-off
              </>
            )}
          </Badge>
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-sm">
          <User className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">
            {booking.profiles?.full_name || "Customer"}
          </span>
        </div>

        <div className="mt-1.5 flex items-start gap-1.5 text-sm text-muted-foreground">
          <PawPrint className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {petNames.length} pet{petNames.length === 1 ? "" : "s"}
            {petNames.length ? ` — ${petNames.join(", ")}` : ""}
          </span>
        </div>
      </Card>
    </Link>
  );
}
