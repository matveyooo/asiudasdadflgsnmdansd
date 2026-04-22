import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-10 w-full rounded-lg border border-bg-line bg-bg-elev px-3 text-sm",
      "text-fg placeholder:text-fg-dim",
      "focus:outline-none focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20",
      "disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "min-h-[96px] w-full rounded-lg border border-bg-line bg-bg-elev p-3 text-sm",
      "text-fg placeholder:text-fg-dim",
      "focus:outline-none focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export function Field({
  label,
  error,
  hint,
  children,
  className,
}: {
  label?: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      {label ? (
        <span className="text-xs font-medium uppercase tracking-wider text-fg-muted">
          {label}
        </span>
      ) : null}
      {children}
      {error ? (
        <span className="block text-xs text-brand-300">{error}</span>
      ) : hint ? (
        <span className="block text-xs text-fg-dim">{hint}</span>
      ) : null}
    </label>
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-10 w-full appearance-none rounded-lg border border-bg-line bg-bg-elev px-3 pr-8 text-sm",
        "text-fg focus:outline-none focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/20",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
