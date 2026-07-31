import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/brand";
import { UserMenu } from "@/components/user-menu";
import { PreviewBanner } from "@/components/preview-banner";
import { Badge } from "@/components/ui/badge";
import { requireAdmin } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const configured = isSupabaseConfigured();
  const profile = configured ? await requireAdmin() : null;
  const name = profile?.full_name || (configured ? "Admin" : "Preview Admin");

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <PreviewBanner />
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Brand href="/admin" />
          <Badge variant="secondary" className="ml-1">
            Salon admin
          </Badge>
          <div className="ml-auto flex items-center gap-4">
            <Link
              href="/dashboard"
              className="hidden items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground sm:flex"
            >
              <ArrowLeft className="h-4 w-4" /> Customer view
            </Link>
            <UserMenu name={name} />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
