import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeader({
  eyebrow,
  title,
  description,
  href,
  actionLabel,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  actionLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-6 flex items-end justify-between gap-6", className)}>
      <div className="max-w-2xl">
        {eyebrow ? (
          <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-brand-300">
            <span className="h-px w-6 bg-brand-500/60" />
            {eyebrow}
          </div>
        ) : null}
        <h2 className="font-display text-2xl font-semibold tracking-tight text-fg md:text-[28px]">
          {title}
        </h2>
        {description ? (
          <p className="mt-2 text-sm text-fg-muted">{description}</p>
        ) : null}
      </div>
      {href ? (
        <Link
          href={href as never}
          className="group inline-flex items-center gap-1.5 text-sm text-fg-muted transition-colors hover:text-fg"
        >
          {actionLabel ?? "Смотреть все"}
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      ) : null}
    </div>
  );
}

export function Section({
  className,
  children,
  id,
}: {
  className?: string;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className={cn("py-14 md:py-20", className)}>
      <div className="container-pl">{children}</div>
    </section>
  );
}
