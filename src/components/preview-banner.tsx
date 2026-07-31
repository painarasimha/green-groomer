import { AlertTriangle } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Shown only when Supabase credentials are missing. The UI is fully browsable in
 * this "preview" mode; auth and data actions are disabled until .env.local is set.
 */
export function PreviewBanner() {
  if (isSupabaseConfigured()) return null;
  return (
    <div className="flex items-center justify-center gap-2 bg-amber-100 px-4 py-2 text-center text-sm font-medium text-amber-900">
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <span>
        Preview mode — add your Supabase keys to <code>.env.local</code> to enable
        sign-in and booking. See the README.
      </span>
    </div>
  );
}
