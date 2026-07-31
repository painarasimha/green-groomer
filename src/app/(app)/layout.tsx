import { AppHeader } from "@/components/app-header";
import { PreviewBanner } from "@/components/preview-banner";
import { requireProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // In preview mode there is no auth; show a friendly placeholder identity so the
  // shell renders for design review.
  const configured = isSupabaseConfigured();
  const profile = configured ? await requireProfile() : null;

  const name = profile?.full_name || (configured ? "there" : "Preview User");
  const isAdmin = profile?.is_admin ?? false;

  return (
    <div className="flex min-h-screen flex-col">
      <PreviewBanner />
      <AppHeader name={name} isAdmin={isAdmin} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
