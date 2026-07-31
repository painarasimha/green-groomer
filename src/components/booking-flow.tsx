"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import {
  Loader2,
  PawPrint,
  Check,
  Truck,
  CalendarDays,
  Clock,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Pet } from "@/lib/supabase/types";
import {
  BOOKING,
  generateSlots,
  isOpenOn,
  SALON,
} from "@/lib/salon-config";
import { toDateKey, formatDateLong } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { addDays, startOfDay } from "date-fns";

const SLOTS = generateSlots();

function SectionHeading({
  step,
  title,
  hint,
}: {
  step: number;
  title: string;
  hint?: string;
}) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
        {step}
      </span>
      <div>
        <h2 className="font-heading text-lg font-semibold leading-tight">
          {title}
        </h2>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}

export function BookingFlow({ pets }: { pets: Pet[] }) {
  const router = useRouter();

  const [selectedPetIds, setSelectedPetIds] = useState<string[]>(
    pets.length === 1 ? [pets[0].id] : [],
  );
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [time, setTime] = useState<string | null>(null);
  const [pickup, setPickup] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [bookedTimes, setBookedTimes] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  // The calendar depends on "now", which differs between server and client.
  // Render it only after mount to avoid a hydration mismatch.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const dateKey = date ? toDateKey(date) : null;

  // Real-time availability: refetch booked slots whenever the date changes.
  useEffect(() => {
    if (!dateKey || !isSupabaseConfigured()) {
      setBookedTimes([]);
      return;
    }
    let active = true;
    setLoadingSlots(true);
    setTime(null);
    const supabase = createClient();
    supabase
      .from("bookings")
      .select("start_time")
      .eq("booking_date", dateKey)
      .then(({ data }) => {
        if (!active) return;
        setBookedTimes((data ?? []).map((r) => (r.start_time as string).slice(0, 5)));
        setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [dateKey]);

  function togglePet(id: string) {
    setSelectedPetIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  }

  const selectedPets = pets.filter((p) => selectedPetIds.includes(p.id));
  const canSubmit =
    selectedPetIds.length > 0 && !!dateKey && !!time && !submitting;

  async function onConfirm() {
    if (!canSubmit || !dateKey || !time) return;
    if (!isSupabaseConfigured()) {
      toast.error("Add your Supabase keys to .env.local to confirm bookings.");
      return;
    }
    setSubmitting(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSubmitting(false);
      toast.error("Please log in again.");
      return;
    }

    // Create the booking (DB unique constraint guards against slot races).
    const { data: booking, error } = await supabase
      .from("bookings")
      .insert({
        owner_id: user.id,
        booking_date: dateKey,
        start_time: time,
        pickup,
      })
      .select("id")
      .single();

    if (error || !booking) {
      setSubmitting(false);
      if (error?.code === "23505") {
        toast.error("That slot was just taken. Please pick another time.");
        // Refresh availability.
        const { data } = await supabase
          .from("bookings")
          .select("start_time")
          .eq("booking_date", dateKey);
        setBookedTimes((data ?? []).map((r) => (r.start_time as string).slice(0, 5)));
        setTime(null);
      } else {
        toast.error(error?.message ?? "Could not create booking.");
      }
      return;
    }

    // Attach pets with their per-pet notes.
    const rows = selectedPetIds.map((petId) => ({
      booking_id: booking.id,
      pet_id: petId,
      note: notes[petId]?.trim() || null,
    }));
    const { error: bpErr } = await supabase.from("booking_pets").insert(rows);

    if (bpErr) {
      // Roll back the booking so we don't leave an empty one.
      await supabase.from("bookings").delete().eq("id", booking.id);
      setSubmitting(false);
      toast.error(bpErr.message);
      return;
    }

    toast.success("Grooming session booked! 🐾");
    router.push("/bookings");
    router.refresh();
  }

  const minDate = startOfDay(new Date());
  const maxDate = addDays(minDate, BOOKING.maxDaysAhead);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-8">
        {/* 1. Pets */}
        <Card className="p-6">
          <SectionHeading
            step={1}
            title="Who's getting groomed?"
            hint="Select one or more pets."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {pets.map((pet) => {
              const selected = selectedPetIds.includes(pet.id);
              return (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => togglePet(pet.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors",
                    selected
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40",
                  )}
                >
                  <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary">
                    {pet.photo_url ? (
                      <Image
                        src={pet.photo_url}
                        alt={pet.name}
                        fill
                        className="object-cover"
                        sizes="48px"
                        unoptimized
                      />
                    ) : (
                      <PawPrint className="h-5 w-5 text-secondary-foreground/60" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{pet.name}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {pet.breed || "Pet"}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full border-2",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border",
                    )}
                  >
                    {selected && <Check className="h-4 w-4" />}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        {/* 2. Date & time */}
        <Card className="p-6">
          <SectionHeading
            step={2}
            title="Pick a date & time"
            hint={`${SALON.hoursLabel}. Taken slots are greyed out.`}
          />
          <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
            {mounted ? (
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                startMonth={minDate}
                endMonth={maxDate}
                disabled={(d) => d < minDate || d > maxDate || !isOpenOn(d)}
                className="rounded-2xl border p-3"
              />
            ) : (
              <div className="h-[320px] w-[280px] rounded-2xl border" />
            )}
            <div>
              <p className="mb-2 text-sm font-medium">
                {date
                  ? `Available times — ${formatDateLong(toDateKey(date))}`
                  : "Select a date to see times"}
              </p>
              {loadingSlots ? (
                <div className="flex items-center gap-2 py-8 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" /> Checking availability…
                </div>
              ) : date ? (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {SLOTS.map((slot) => {
                    const taken = bookedTimes.includes(slot.value);
                    const active = time === slot.value;
                    return (
                      <button
                        key={slot.value}
                        type="button"
                        disabled={taken}
                        onClick={() => setTime(slot.value)}
                        className={cn(
                          "rounded-xl border px-2 py-2 text-sm font-medium transition-colors",
                          taken &&
                            "cursor-not-allowed border-dashed text-muted-foreground/40 line-through",
                          !taken &&
                            !active &&
                            "border-border hover:border-primary hover:bg-primary/5",
                          active &&
                            "border-primary bg-primary text-primary-foreground",
                        )}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="py-8 text-sm text-muted-foreground">
                  No date selected yet.
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* 3. Pickup + notes */}
        <Card className="p-6">
          <SectionHeading
            step={3}
            title="Pickup & notes"
            hint="Tell us anything specific for this visit."
          />
          <div className="flex items-center justify-between rounded-2xl border bg-muted/40 p-4">
            <div className="flex items-center gap-3">
              <Truck className="h-5 w-5 text-primary" />
              <div>
                <Label htmlFor="pickup" className="font-semibold">
                  Groomer pickup
                </Label>
                <p className="text-sm text-muted-foreground">
                  On: we pick up your pet. Off: you drop them at the salon.
                </p>
              </div>
            </div>
            <Switch id="pickup" checked={pickup} onCheckedChange={setPickup} />
          </div>

          {selectedPets.length > 0 && (
            <div className="mt-5 space-y-4">
              <p className="text-sm font-medium">Notes per pet (optional)</p>
              {selectedPets.map((pet) => (
                <div key={pet.id} className="space-y-1.5">
                  <Label htmlFor={`note-${pet.id}`} className="text-muted-foreground">
                    {pet.name}
                  </Label>
                  <Textarea
                    id={`note-${pet.id}`}
                    value={notes[pet.id] ?? ""}
                    onChange={(e) =>
                      setNotes((n) => ({ ...n, [pet.id]: e.target.value }))
                    }
                    placeholder={`Grooming preferences or recent health notes for ${pet.name}…`}
                    rows={2}
                  />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Summary rail */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <Card className="space-y-4 p-6">
          <h3 className="font-heading text-lg font-semibold">Booking summary</h3>
          <div className="space-y-3 text-sm">
            <SummaryRow
              icon={<PawPrint className="h-4 w-4" />}
              label="Pets"
              value={
                selectedPets.length
                  ? selectedPets.map((p) => p.name).join(", ")
                  : "None selected"
              }
            />
            <SummaryRow
              icon={<CalendarDays className="h-4 w-4" />}
              label="Date"
              value={date ? formatDateLong(toDateKey(date)) : "Not chosen"}
            />
            <SummaryRow
              icon={<Clock className="h-4 w-4" />}
              label="Time"
              value={
                time ? SLOTS.find((s) => s.value === time)?.label ?? time : "Not chosen"
              }
            />
            <SummaryRow
              icon={<Truck className="h-4 w-4" />}
              label="Pickup"
              value={pickup ? "Groomer pickup" : "Drop-off at salon"}
            />
          </div>
          <Button
            size="lg"
            className="w-full gap-1.5"
            disabled={!canSubmit}
            onClick={onConfirm}
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Confirm booking
          </Button>
          {!canSubmit && !submitting && (
            <p className="text-center text-xs text-muted-foreground">
              Select at least one pet, a date and a time.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="flex items-center gap-1.5 text-muted-foreground">
        {icon} {label}
      </span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
