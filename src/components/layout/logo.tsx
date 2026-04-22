import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  compact,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)}>
      <span className="relative grid h-9 w-9 place-items-center rounded-md bg-brand-grad shadow-glow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none">
          <path
            d="M4 20V4h8a6 6 0 0 1 0 12H8v4H4Zm4-8h4a2 2 0 1 0 0-4H8v4Z"
            fill="currentColor"
          />
        </svg>
        <span className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-white/10" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[15px] font-bold tracking-tight text-fg">
            Pro<span className="text-brand-400">loG</span>
          </span>
          <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.25em] text-fg-dim">
            Tomsk · Esports
          </span>
        </span>
      )}
    </Link>
  );
}
