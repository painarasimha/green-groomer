"use server";

import { randomUUID } from "node:crypto";
import { getSessionUserId } from "@/lib/session";
import { isR2Configured, presignPutUrl, publicUrlForKey } from "@/lib/r2";

export type UploadUrlResult = {
  ok: boolean;
  uploadUrl?: string;
  publicUrl?: string;
  error?: string;
};

/**
 * Hand the signed-in user a short-lived presigned URL to upload one pet photo
 * to R2 (scoped to their own folder), plus the public URL to store afterwards.
 */
export async function createPetPhotoUploadUrl(input: {
  ext: string;
}): Promise<UploadUrlResult> {
  if (!isR2Configured()) {
    return { ok: false, error: "Photo storage isn't configured yet." };
  }
  const userId = await getSessionUserId();
  if (!userId) return { ok: false, error: "Please log in again." };

  const ext = (input.ext || "jpg").replace(/[^a-z0-9]/gi, "").toLowerCase() || "jpg";
  const key = `pets/${userId}/${randomUUID()}.${ext}`;

  const uploadUrl = await presignPutUrl(key);
  return { ok: true, uploadUrl, publicUrl: publicUrlForKey(key) };
}
