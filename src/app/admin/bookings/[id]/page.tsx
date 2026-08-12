import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Truck,
  Home,
  PawPrint,
  Phone,
  MapPin,
  User,
  Utensils,
  Pill,
  HeartPulse,
  StickyNote,
} from "lucide-react";
import { getAdminBooking } from "@/lib/data";
import type { AdminBooking } from "@/lib/types";
import { isDbConfigured } from "@/lib/db";
import { formatStoredTime } from "@/lib/salon-config";
import { formatDateLong, toDateKey } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

function previewDetail(id: string): AdminBooking {
  return {
    id,
    owner_id: "preview",
    booking_date: toDateKey(new Date()),
    start_time: "12:00:00",
    pickup: false,
    status: "confirmed",
    created_at: "",
    owner: {
      id: "preview",
      email: "meera@example.com",
      full_name: "Meera Iyer",
      phone: "+91 90000 00000",
      address: "12 Placeholder Lane, Sample Area, Your City",
      is_admin: false,
      created_at: "",
    },
    pets: [
      {
        id: "bp1",
        booking_id: id,
        pet_id: "pet1",
        note: "Nervous around clippers — go slow. Trim nails short.",
        pet: {
          id: "pet1",
          owner_id: "preview",
          name: "Luna",
          photo_url: null,
          breed: "Shih Tzu",
          age: "1 year",
          diet: "Grain-free kibble. No chicken (allergy).",
          medications: "None",
          notes: "Sensitive skin on belly.",
          created_at: "",
        },
      },
      {
        id: "bp2",
        booking_id: id,
        pet_id: "pet2",
        note: "Full groom + summer cut.",
        pet: {
          id: "pet2",
          owner_id: "preview",
          name: "Coco",
          photo_url: null,
          breed: "Pomeranian",
          age: "3 years",
          diet: "Twice-daily wet food.",
          medications: "Ear drops after bath.",
          notes: "Loves treats — good for cooperation.",
          created_at: "",
        },
      },
    ],
  };
}

function InfoLine({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="text-sm">{value?.trim() ? value : "—"}</p>
      </div>
    </div>
  );
}

export default async function AdminBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const configured = isDbConfigured();
  const booking = configured ? await getAdminBooking(id) : previewDetail(id);

  if (!booking) notFound();

  const owner = booking.owner;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to today
      </Link>

      {/* Appointment header */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-heading text-2xl font-bold">
              <CalendarDays className="h-6 w-6 text-primary" />
              {formatDateLong(booking.booking_date)}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {formatStoredTime(booking.start_time)}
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
            </div>
          </div>
          <Badge
            variant={booking.pickup ? "default" : "secondary"}
            className="gap-1 text-sm"
          >
            {booking.pickup ? (
              <>
                <Truck className="h-3.5 w-3.5" /> Pickup needed
              </>
            ) : (
              <>
                <Home className="h-3.5 w-3.5" /> Customer drops off
              </>
            )}
          </Badge>
        </div>
      </Card>

      {/* Pets */}
      <div className="space-y-4">
        <h2 className="font-heading text-lg font-semibold">
          Pets in this booking ({booking.pets.length})
        </h2>
        {booking.pets.map((bp) => {
          const pet = bp.pet;
          return (
            <Card key={bp.id} className="p-6">
              <div className="flex items-center gap-4">
                <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary">
                  {pet?.photo_url ? (
                    <Image
                      src={pet.photo_url}
                      alt={pet.name}
                      fill
                      className="object-cover"
                      sizes="64px"
                      unoptimized
                    />
                  ) : (
                    <PawPrint className="h-7 w-7 text-secondary-foreground/60" />
                  )}
                </span>
                <div>
                  <h3 className="font-heading text-xl font-bold">
                    {pet?.name ?? "Pet"}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {[pet?.breed, pet?.age].filter(Boolean).join(" · ") ||
                      "Pet details"}
                  </p>
                </div>
              </div>

              {/* Per-pet grooming note for THIS booking */}
              <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
                  <StickyNote className="h-3.5 w-3.5" /> Grooming note for this visit
                </p>
                <p className="mt-1 text-sm">
                  {bp.note?.trim()
                    ? bp.note
                    : "No specific note — see the pet's saved details below."}
                </p>
              </div>

              <Separator className="my-4" />

              {/* Pet's stored profile info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <InfoLine
                  icon={<Utensils className="h-4 w-4" />}
                  label="Diet"
                  value={pet?.diet}
                />
                <InfoLine
                  icon={<Pill className="h-4 w-4" />}
                  label="Medications"
                  value={pet?.medications}
                />
                <InfoLine
                  icon={<HeartPulse className="h-4 w-4" />}
                  label="Health / handling notes"
                  value={pet?.notes}
                />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Owner section */}
      <div className="space-y-4">
        <h2 className="font-heading text-lg font-semibold">Pet owner</h2>
        <Card className="p-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <InfoLine
              icon={<User className="h-4 w-4" />}
              label="Name"
              value={owner?.full_name}
            />
            <InfoLine
              icon={<Phone className="h-4 w-4" />}
              label="Phone"
              value={owner?.phone}
            />
            <InfoLine
              icon={<MapPin className="h-4 w-4" />}
              label="Address"
              value={owner?.address}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
