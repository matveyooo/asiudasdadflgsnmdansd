import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "brand" | "success" | "warn" | "danger" | "info";

const tones: Record<Tone, string> = {
  neutral: "bg-bg-elev text-fg-muted border-bg-line",
  brand: "bg-brand-500/12 text-brand-300 border-brand-500/30",
  success: "bg-success/12 text-success border-success/30",
  warn: "bg-warn/12 text-warn border-warn/30",
  danger: "bg-danger/15 text-brand-200 border-danger/40",
  info: "bg-sky-500/12 text-sky-300 border-sky-500/30",
};

export function Badge({
  tone = "neutral",
  className,
  dot,
  children,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone; dot?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider",
        tones[tone],
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            tone === "success" && "bg-success animate-pulseGlow",
            tone === "brand" && "bg-brand-400",
            tone === "warn" && "bg-warn",
            tone === "danger" && "bg-danger",
            tone === "info" && "bg-sky-400",
            tone === "neutral" && "bg-fg-muted",
          )}
        />
      ) : null}
      {children}
    </span>
  );
}
