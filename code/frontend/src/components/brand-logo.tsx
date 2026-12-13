import { cn } from "@/lib/utils";

/** The Chat Detective mark: a magnifying glass over a chat. Mirrors public/favicon.svg. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={cn("size-7 shrink-0", className)} aria-hidden>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <circle cx="14.5" cy="14.5" r="6" className="stroke-primary-foreground" strokeWidth="2.2" />
      <path d="m19 19 4.5 4.5" className="stroke-primary-foreground" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="12.3" cy="14.5" r="1" className="fill-primary-foreground" />
      <circle cx="16.7" cy="14.5" r="1" className="fill-primary-foreground" />
    </svg>
  );
}
