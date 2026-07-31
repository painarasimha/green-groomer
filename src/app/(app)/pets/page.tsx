import Link from "next/link";
import { Plus, PawPrint } from "lucide-react";
import { PetCard } from "@/components/pet-card";
import { Button } from "@/components/ui/button";
import { getMyPets } from "@/lib/data";

export default async function PetsPage() {
  const pets = await getMyPets();

  return (
    <div>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My pets</h1>
          <p className="mt-1 text-muted-foreground">
            Add each pet once — we&apos;ll keep their details ready for every visit.
          </p>
        </div>
        <Button className="gap-1.5" render={<Link href="/pets/new" />}>
          <Plus className="h-4 w-4" /> Add pet
        </Button>
      </div>

      {pets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-muted/40 px-6 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
            <PawPrint className="h-8 w-8" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-semibold">
            No pets yet
          </h2>
          <p className="mt-1 max-w-sm text-muted-foreground">
            Add your first furry friend to start booking grooming sessions.
          </p>
          <Button className="mt-5 gap-1.5" render={<Link href="/pets/new" />}>
            <Plus className="h-4 w-4" /> Add your first pet
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pets.map((pet) => (
            <PetCard key={pet.id} pet={pet} />
          ))}
        </div>
      )}
    </div>
  );
}
