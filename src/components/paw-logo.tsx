import { cn } from "@/lib/utils";

/** Simple, friendly paw mark used as the brand icon. */
export function PawLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="currentColor"
      aria-hidden="true"
      className={cn("h-6 w-6", className)}
    >
      <ellipse cx="20" cy="20" rx="7" ry="9" />
      <ellipse cx="44" cy="20" rx="7" ry="9" />
      <ellipse cx="10" cy="36" rx="6" ry="8" />
      <ellipse cx="54" cy="36" rx="6" ry="8" />
      <path d="M32 30c8 0 15 6 15 14 0 6-5 9-10 9-2 0-3-1-5-1s-3 1-5 1c-5 0-10-3-10-9 0-8 7-14 15-14z" />
    </svg>
  );
}
