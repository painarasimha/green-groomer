"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import { Loader2, Camera, PawPrint } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Pet } from "@/lib/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function PetForm({
  pet,
  redirectTo = "/pets",
}: {
  pet?: Pet;
  redirectTo?: string;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(pet?.name ?? "");
  const [breed, setBreed] = useState(pet?.breed ?? "");
  const [age, setAge] = useState(pet?.age ?? "");
  const [diet, setDiet] = useState(pet?.diet ?? "");
  const [medications, setMedications] = useState(pet?.medications ?? "");
  const [notes, setNotes] = useState(pet?.notes ?? "");

  const [photoUrl, setPhotoUrl] = useState<string | null>(pet?.photo_url ?? null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(pet?.photo_url ?? null);
  const [saving, setSaving] = useState(false);

  function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Please choose an image under 5 MB.");
      return;
    }
    setPhotoFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isSupabaseConfigured()) {
      toast.error("Add your Supabase keys to .env.local to save pets.");
      return;
    }
    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      toast.error("Please log in again.");
      return;
    }

    try {
      let finalPhotoUrl = photoUrl;

      if (photoFile) {
        const ext = photoFile.name.split(".").pop() || "jpg";
        const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("pet-photos")
          .upload(path, photoFile, { upsert: true });
        if (upErr) throw upErr;
        finalPhotoUrl = supabase.storage.from("pet-photos").getPublicUrl(path)
          .data.publicUrl;
      }

      const payload = {
        name,
        breed: breed || null,
        age: age || null,
        diet: diet || null,
        medications: medications || null,
        notes: notes || null,
        photo_url: finalPhotoUrl,
      };

      if (pet) {
        const { error } = await supabase
          .from("pets")
          .update(payload)
          .eq("id", pet.id);
        if (error) throw error;
        toast.success(`${name} updated.`);
      } else {
        const { error } = await supabase
          .from("pets")
          .insert({ ...payload, owner_id: user.id });
        if (error) throw error;
        toast.success(`${name} added.`);
      }

      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save pet.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* Photo */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-border bg-muted transition-colors hover:border-primary"
        >
          {preview ? (
            <Image
              src={preview}
              alt="Pet"
              fill
              className="object-cover"
              sizes="96px"
              unoptimized
            />
          ) : (
            <PawPrint className="h-8 w-8 text-muted-foreground" />
          )}
          <span className="absolute bottom-0 flex w-full items-center justify-center gap-1 bg-foreground/60 py-0.5 text-[10px] font-medium text-white">
            <Camera className="h-3 w-3" /> Photo
          </span>
        </button>
        <div className="text-sm text-muted-foreground">
          <p className="font-medium text-foreground">Add a photo of your pet</p>
          <p>A clear face shot helps the groomer recognise them. JPG/PNG, up to 5 MB.</p>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onPickPhoto}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name">Pet name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Bruno"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="breed">Breed</Label>
          <Input
            id="breed"
            value={breed}
            onChange={(e) => setBreed(e.target.value)}
            placeholder="Golden Retriever"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="age">Age</Label>
          <Input
            id="age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="e.g. 3 years"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="diet">Diet</Label>
        <Textarea
          id="diet"
          value={diet}
          onChange={(e) => setDiet(e.target.value)}
          placeholder="What they eat, allergies, treats to avoid…"
          rows={2}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="medications">Medications</Label>
        <Textarea
          id="medications"
          value={medications}
          onChange={(e) => setMedications(e.target.value)}
          placeholder="Any medication and schedule the groomer should know about"
          rows={2}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="notes">Other health / handling info</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Skin conditions, temperament, anything that helps us care for them"
          rows={3}
        />
      </div>

      <div className="flex gap-3">
        <Button type="submit" size="lg" disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {pet ? "Save changes" : "Add pet"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={() => router.push(redirectTo)}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
