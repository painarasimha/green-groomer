import Link from "next/link";
import {
  CalendarPlus,
  PawPrint,
  Truck,
  Bath,
  Scissors,
  Sparkles,
  Clock,
  MapPin,
  Phone,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { PreviewBanner } from "@/components/preview-banner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SALON } from "@/lib/salon-config";

const STEPS = [
  {
    icon: PawPrint,
    title: "Create your pet's profile",
    body: "Add your pet's photo, breed, diet and any health notes — once.",
  },
  {
    icon: CalendarPlus,
    title: "Pick a date & time",
    body: "Choose from real-time available slots that fit your schedule.",
  },
  {
    icon: Truck,
    title: "Pickup or drop-off",
    body: "We can collect your pet, or you bring them to the salon — your call.",
  },
];

// Placeholder services — replace copy/prices with the salon's real offering.
const SERVICES = [
  { icon: Bath, title: "Bath & Brush", body: "A gentle wash, blow-dry and brush-out." },
  { icon: Scissors, title: "Full Groom", body: "Bath, haircut, nails and ear care." },
  { icon: Sparkles, title: "Spa Add-ons", body: "De-shedding, teeth care and more." },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PreviewBanner />

      {/* Header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Brand />
        <div className="flex items-center gap-2">
          <Button variant="ghost" render={<Link href="/login" />}>
            Log in
          </Button>
          <Button className="gap-1.5 rounded-full" render={<Link href="/signup" />}>
            <CalendarPlus className="h-4 w-4" /> Book Now
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="paw-field">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground">
              <PawPrint className="h-4 w-4" /> Online grooming booking
            </span>
            <h1 className="mt-5 font-heading text-4xl font-bold leading-tight sm:text-5xl">
              {SALON.tagline}
            </h1>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              {`Book a grooming session at ${SALON.name} in minutes. Create a profile for your pet, choose a time that works, and we'll take care of the rest.`}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="gap-1.5 rounded-full"
                render={<Link href="/signup" />}
              >
                <CalendarPlus className="h-5 w-5" /> Book a session
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-full bg-background/60"
                render={<Link href="/login" />}
              >
                I already have an account
              </Button>
            </div>
          </div>

          <div className="relative">
            <Card className="rotate-1 p-8 shadow-xl shadow-primary/10">
              <div className="flex items-center gap-4">
                <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
                  <PawPrint className="h-10 w-10" />
                </span>
                <div>
                  <p className="font-heading text-xl font-bold">Happy, healthy coats</p>
                  <p className="text-muted-foreground">
                    Gentle care your pet will love.
                  </p>
                </div>
              </div>
              <div className="mt-6 space-y-3">
                {STEPS.map((s) => (
                  <div key={s.title} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                      <s.icon className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-medium">{s.title}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto w-full max-w-6xl px-6 py-16">
        <h2 className="text-center font-heading text-3xl font-bold">
          What we offer
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-center text-muted-foreground">
          {/* TODO(client): replace with the salon's real services & prices. */}
          A few of the ways we help your pet look and feel their best.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {SERVICES.map((s) => (
            <Card key={s.title} className="p-6 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <s.icon className="h-7 w-7" />
              </span>
              <h3 className="mt-4 font-heading text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-secondary/30">
        <div className="mx-auto w-full max-w-6xl px-6 py-16">
          <h2 className="text-center font-heading text-3xl font-bold">
            Booking is easy
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold">
                  {s.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button
              size="lg"
              className="gap-1.5 rounded-full"
              render={<Link href="/signup" />}
            >
              <CalendarPlus className="h-5 w-5" /> Get started
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-border">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-6 py-10 sm:grid-cols-2">
          <div>
            <Brand />
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              {SALON.tagline}
            </p>
          </div>
          <div className="space-y-2 text-sm text-muted-foreground sm:text-right">
            {/* TODO(client): real contact details live in src/lib/salon-config.ts */}
            <p className="flex items-center gap-2 sm:justify-end">
              <Clock className="h-4 w-4" /> {SALON.hoursLabel}
            </p>
            <p className="flex items-center gap-2 sm:justify-end">
              <MapPin className="h-4 w-4" /> {SALON.address}
            </p>
            <p className="flex items-center gap-2 sm:justify-end">
              <Phone className="h-4 w-4" /> {SALON.phone}
            </p>
          </div>
        </div>
        <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {SALON.name}. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
