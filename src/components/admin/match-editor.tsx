"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function MatchScoreEditor({
  matchId,
  initialHome,
  initialAway,
  finished,
  homeLabel,
  awayLabel,
}: {
  matchId: string;
  initialHome: number;
  initialAway: number;
  finished: boolean;
  homeLabel: string;
  awayLabel: string;
}) {
  const router = useRouter();
  const [home, setHome] = useState(initialHome);
  const [away, setAway] = useState(initialAway);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  async function submit() {
    setError(null);
    start(async () => {
      const res = await fetch(`/api/admin/matches/${matchId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ homeScore: home, awayScore: away, status: "FINISHED" }),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        setError(b.error ?? "Ошибка сохранения");
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-2">
      <span className="flex-1 truncate text-xs text-fg-muted">
        {homeLabel} vs {awayLabel}
      </span>
      <Input
        type="number"
        min={0}
        max={99}
        value={home}
        onChange={(e) => setHome(Number(e.currentTarget.value))}
        className="h-8 w-14 text-center"
      />
      <span className="text-fg-dim">:</span>
      <Input
        type="number"
        min={0}
        max={99}
        value={away}
        onChange={(e) => setAway(Number(e.currentTarget.value))}
        className="h-8 w-14 text-center"
      />
      <Button size="sm" loading={pending} onClick={submit}>
        {finished ? "Обновить" : "Зафиксировать"}
      </Button>
      {error ? (
        <span className="text-xs text-brand-200">{error}</span>
      ) : null}
    </div>
  );
}
