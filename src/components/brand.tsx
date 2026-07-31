import Link from "next/link";
import { PawLogo } from "@/components/paw-logo";
import { SALON } from "@/lib/salon-config";
import { cn } from "@/lib/utils";

/** Brand lockup: paw badge + salon name. Sits top-left in headers. */
export function Brand({
  href = "/",
  className,
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-2.5 font-heading font-bold text-foreground",
        className,
      )}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:-rotate-6">
        <PawLogo className="h-5 w-5" />
      </span>
      <span className="text-lg leading-none tracking-tight">{SALON.name}</span>
    </Link>
  );
}
