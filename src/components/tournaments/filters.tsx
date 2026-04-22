"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { cn } from "@/lib/utils";

const STATUSES = [
  { key: "all", label: "Все" },
  { key: "ongoing", label: "Идут" },
  { key: "registration", label: "Регистрация" },
  { key: "announced", label: "Анонс" },
  { key: "finished", label: "Завершённые" },
] as const;

const GAMES = ["ALL", "CS2", "DOTA2", "VALORANT", "RUST"] as const;

export function TournamentFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, start] = useTransition();

  const active = params.get("status") ?? "all";
  const activeGame = params.get("game") ?? "ALL";

  const update = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value === "all" || value === "ALL") next.delete(key);
      else next.set(key, value);
      start(() => router.replace(`/tournaments?${next.toString()}`));
    },
    [params, router],
  );

  return (
    <div className={cn("flex flex-col gap-4", pending && "opacity-70")}>
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-bg-line bg-bg-elev p-1">
        {STATUSES.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => update("status", s.key)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              active === s.key
                ? "bg-brand-500 text-white shadow-glow-sm"
                : "text-fg-muted hover:text-fg",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] uppercase tracking-wider text-fg-dim">Дисциплина</span>
        {GAMES.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => update("game", g)}
            className={cn(
              "rounded-md border px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider transition-colors",
              activeGame === g
                ? "border-brand-500/60 bg-brand-500/10 text-brand-200"
                : "border-bg-line bg-bg-elev text-fg-muted hover:text-fg",
            )}
          >
            {g === "ALL" ? "все" : g}
          </button>
        ))}
      </div>
    </div>
  );
}
