import { notFound } from "next/navigation";
import { PetForm } from "@/components/pet-form";
import { DeletePetButton } from "@/components/delete-pet-button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getPet } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function EditPetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pet = await getPet(id);

  if (!pet && isSupabaseConfigured()) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{pet?.name ?? "Edit pet"}</h1>
          <p className="mt-1 text-muted-foreground">Update their details anytime.</p>
        </div>
        {pet && <DeletePetButton petId={pet.id} petName={pet.name} />}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Pet details</CardTitle>
        </CardHeader>
        <CardContent>
          {pet ? (
            <PetForm pet={pet} />
          ) : (
            <p className="text-muted-foreground">
              Pet details load here once Supabase is connected.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
