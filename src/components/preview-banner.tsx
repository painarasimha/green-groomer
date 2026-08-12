import { AlertTriangle } from "lucide-react";
import { isDbConfigured } from "@/lib/db";

/**
 * Shown only when the database is not connected. The UI is fully browsable in
 * this "preview" mode; auth and data actions are disabled until DATABASE_URL is set.
 */
export function PreviewBanner() {
  if (isDbConfigured()) return null;
  return (
    <div className="flex items-center justify-center gap-2 bg-amber-100 px-4 py-2 text-center text-sm font-medium text-amber-900">
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <span>
        Preview mode — add your Neon <code>DATABASE_URL</code> to enable sign-in
        and booking. See the README.
      </span>
    </div>
  );
}
