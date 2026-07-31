"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function DeletePetButton({
  petId,
  petName,
}: {
  petId: string;
  petName: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onDelete() {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("pets").delete().eq("id", petId);
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${petName} removed.`);
    router.push("/pets");
    router.refresh();
  }

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            className="gap-1.5 text-destructive hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" /> Remove pet
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove {petName}?</DialogTitle>
          <DialogDescription>
            This deletes {petName}&apos;s profile. Past bookings that included them
            will lose this pet&apos;s details. This can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button variant="destructive" onClick={onDelete} disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Remove
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
