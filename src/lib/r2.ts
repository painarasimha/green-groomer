import { AwsClient } from "aws4fetch";

/**
 * Cloudflare R2 (S3-compatible object storage) for pet photos. SERVER-ONLY —
 * the credentials are secrets and must never reach the client. The browser
 * uploads via a short-lived presigned PUT URL generated here.
 *
 * Required env vars:
 *   R2_ACCOUNT_ID          Cloudflare account id
 *   R2_ACCESS_KEY_ID       R2 API token access key
 *   R2_SECRET_ACCESS_KEY   R2 API token secret
 *   R2_BUCKET              bucket name
 *   R2_PUBLIC_BASE_URL     public base for reads (r2.dev URL or custom domain),
 *                          e.g. https://pub-xxxx.r2.dev
 */
const R2 = {
  accountId: process.env.R2_ACCOUNT_ID ?? "",
  accessKeyId: process.env.R2_ACCESS_KEY_ID ?? "",
  secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? "",
  bucket: process.env.R2_BUCKET ?? "",
  publicBaseUrl: (process.env.R2_PUBLIC_BASE_URL ?? "").replace(/\/+$/, ""),
};

export function isR2Configured(): boolean {
  return Boolean(
    R2.accountId &&
      R2.accessKeyId &&
      R2.secretAccessKey &&
      R2.bucket &&
      R2.publicBaseUrl,
  );
}

/** A short-lived presigned URL the browser can PUT a file to. */
export async function presignPutUrl(key: string): Promise<string> {
  const client = new AwsClient({
    accessKeyId: R2.accessKeyId,
    secretAccessKey: R2.secretAccessKey,
    service: "s3",
    region: "auto",
  });
  const endpoint = `https://${R2.accountId}.r2.cloudflarestorage.com/${R2.bucket}/${key}`;
  const url = new URL(endpoint);
  url.searchParams.set("X-Amz-Expires", "600"); // 10 minutes
  const signed = await client.sign(url.toString(), {
    method: "PUT",
    aws: { signQuery: true },
  });
  return signed.url;
}

/** The public URL a stored object is served from. */
export function publicUrlForKey(key: string): string {
  return `${R2.publicBaseUrl}/${key}`;
}
