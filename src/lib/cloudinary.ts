/**
 * Cloudinary unsigned uploads. The browser uploads the image straight to
 * Cloudinary using a public cloud name + unsigned upload preset (no secret key
 * on the client), and we store the returned secure URL in the database.
 *
 * Set these in your environment (both are safe to expose — they are public):
 *   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
 *   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET   (an *unsigned* preset)
 */
export const CLOUDINARY_CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";
export const CLOUDINARY_UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "";

export function isCloudinaryConfigured(): boolean {
  return Boolean(CLOUDINARY_CLOUD_NAME && CLOUDINARY_UPLOAD_PRESET);
}

/** Upload an image file to Cloudinary; returns the hosted secure URL. */
export async function uploadToCloudinary(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: "POST", body: form },
  );
  if (!res.ok) {
    throw new Error("Image upload failed. Please try again.");
  }
  const data = (await res.json()) as { secure_url?: string };
  if (!data.secure_url) throw new Error("Image upload did not return a URL.");
  return data.secure_url;
}
