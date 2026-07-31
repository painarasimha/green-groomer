export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/**
 * True only when real Supabase credentials are present. When false, the app runs
 * in "preview" mode: the UI renders so you can see the design, but auth and data
 * actions are disabled with a friendly notice. Fill in .env.local to go live.
 */
export function isSupabaseConfigured(): boolean {
  return (
    SUPABASE_URL.startsWith("http") &&
    SUPABASE_ANON_KEY.length > 20 &&
    !SUPABASE_URL.includes("your-project")
  );
}
