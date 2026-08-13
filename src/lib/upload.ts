import { createPetPhotoUploadUrl } from "@/app/actions/storage";

/**
 * Upload a pet photo to Cloudflare R2 from the browser:
 *  1) ask the server for a short-lived presigned PUT URL (+ the public URL),
 *  2) PUT the file straight to R2,
 *  3) return the public URL to store in the database.
 */
export async function uploadPetPhoto(file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const res = await createPetPhotoUploadUrl({ ext });
  if (!res.ok || !res.uploadUrl || !res.publicUrl) {
    throw new Error(res.error || "Photo uploads aren't available right now.");
  }

  const put = await fetch(res.uploadUrl, {
    method: "PUT",
    body: file,
    headers: { "Content-Type": file.type || "application/octet-stream" },
  });
  if (!put.ok) {
    throw new Error(
      "Image upload failed. If this persists, check the R2 bucket's CORS settings.",
    );
  }
  return res.publicUrl;
}
