import Link from "next/link";
import Image from "next/image";
import { PawPrint, Pencil } from "lucide-react";
import type { Pet } from "@/lib/supabase/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function PetCard({ pet }: { pet: Pet }) {
  return (
    <Card className="group overflow-hidden p-0 transition-shadow hover:shadow-md">
      <Link href={`/pets/${pet.id}`} className="block">
        <div className="relative aspect-[4/3] w-full bg-secondary/40">
          {pet.photo_url ? (
            <Image
              src={pet.photo_url}
              alt={pet.name}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 320px"
              unoptimized
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <PawPrint className="h-10 w-10 text-secondary-foreground/40" />
            </div>
          )}
          <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-background/90 opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
            <Pencil className="h-4 w-4" />
          </span>
        </div>
        <div className="space-y-1 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-lg font-semibold">{pet.name}</h3>
            {pet.age && (
              <Badge variant="secondary" className="shrink-0">
                {pet.age}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {pet.breed || "Mixed / unknown breed"}
          </p>
        </div>
      </Link>
    </Card>
  );
}
