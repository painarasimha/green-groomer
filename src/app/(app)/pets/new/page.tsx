import { PetForm } from "@/components/pet-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function NewPetPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const { welcome } = await searchParams;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">
          {welcome ? "Add your first pet" : "Add a pet"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          The more the groomer knows, the better the care.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Pet details</CardTitle>
          <CardDescription>
            Photo, breed and health info help us look after them well.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PetForm redirectTo={welcome ? "/dashboard" : "/pets"} />
        </CardContent>
      </Card>
    </div>
  );
}
