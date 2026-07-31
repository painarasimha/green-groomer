"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarPlus, LayoutGrid } from "lucide-react";
import { Brand } from "@/components/brand";
import { UserMenu } from "@/components/user-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Home" },
  { href: "/pets", label: "My Pets" },
  { href: "/bookings", label: "Bookings" },
];

export function AppHeader({
  name,
  isAdmin,
}: {
  name: string;
  isAdmin: boolean;
}) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        {/* Book Now sits top-left, right beside the brand, per the brief. */}
        <Brand href="/dashboard" />
        <Button
          size="sm"
          className="ml-1 gap-1.5 rounded-full shadow-sm"
          render={<Link href="/book" />}
        >
          <CalendarPlus className="h-4 w-4" /> Book Now
        </Button>

        <nav className="ml-auto hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              className={cn(
                "ml-1 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                pathname.startsWith("/admin")
                  ? "bg-primary/15 text-primary"
                  : "text-primary/80 hover:bg-primary/10",
              )}
            >
              <LayoutGrid className="h-4 w-4" /> Admin
            </Link>
          )}
        </nav>

        <div className={cn("flex items-center gap-2", "md:ml-3", "ml-auto md:ml-3")}>
          <UserMenu name={name} />
        </div>
      </div>
    </header>
  );
}
