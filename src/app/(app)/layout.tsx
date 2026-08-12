import { AppHeader } from "@/components/app-header";
import { PreviewBanner } from "@/components/preview-banner";
import { requireUser } from "@/lib/auth";
import { isDbConfigured } from "@/lib/db";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // In preview mode there is no auth; show a friendly placeholder identity so the
  // shell renders for design review.
  const configured = isDbConfigured();
  const user = configured ? await requireUser() : null;

  const name = user?.full_name || (configured ? "there" : "Preview User");
  const isAdmin = user?.is_admin ?? false;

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
