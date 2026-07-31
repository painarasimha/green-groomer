import Link from "next/link";
import { Plus, PawPrint } from "lucide-react";
import { BookingFlow } from "@/components/booking-flow";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getMyPets } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Pet } from "@/lib/supabase/types";

// Sample pets so the booking UI is fully viewable in preview mode (no Supabase).
const PREVIEW_PETS: Pet[] = [
  {
    id: "preview-1",
    owner_id: "preview",
    name: "Bruno",
    photo_url: null,
    breed: "Golden Retriever",
    age: "3 years",
    diet: null,
    medications: null,
    notes: null,
    created_at: "",
  },
  {
    id: "preview-2",
    owner_id: "preview",
    name: "Luna",
    photo_url: null,
    breed: "Shih Tzu",
    age: "1 year",
    diet: null,
    medications: null,
    notes: null,
    created_at: "",
  },
];

export default async function BookPage() {
  const configured = isSupabaseConfigured();
  const pets = configured ? await getMyPets() : PREVIEW_PETS;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Book a grooming session</h1>
        <p className="mt-1 text-muted-foreground">
          A few quick steps and your pet&apos;s spa day is set.
        </p>
      </div>

      {configured && pets.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 border-dashed py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <PawPrint className="h-8 w-8" />
          </span>
          <h2 className="font-heading text-lg font-semibold">Add a pet first</h2>
          <p className="max-w-sm text-muted-foreground">
            We need a pet profile before you can book. It only takes a minute.
          </p>
          <Button className="mt-2 gap-1.5" render={<Link href="/pets/new" />}>
            <Plus className="h-4 w-4" /> Add a pet
          </Button>
        </Card>
      ) : (
        <BookingFlow pets={pets} />
      )}
    </div>
  );
}
