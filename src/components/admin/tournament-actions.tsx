"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { TournamentStatus } from "@prisma/client";

export function TournamentActions({
  tournamentId,
  status,
}: {
  tournamentId: string;
  status: TournamentStatus;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  async function setStatus(next: TournamentStatus) {
    start(async () => {
      await fetch(`/api/admin/tournaments/${tournamentId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      router.refresh();
    });
  }

  async function generateBracket() {
    start(async () => {
      const res = await fetch(`/api/admin/tournaments/${tournamentId}/bracket`, {
        method: "POST",
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        alert(b.error ?? "Не удалось сгенерировать сетку");
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "REGISTRATION" && (
        <Button variant="outline" size="sm" loading={pending} onClick={() => setStatus("REGISTRATION")}>
          Открыть регистрацию
        </Button>
      )}
      {status !== "ONGOING" && (
        <Button variant="outline" size="sm" loading={pending} onClick={() => setStatus("ONGOING")}>
          Запустить
        </Button>
      )}
      {status !== "FINISHED" && (
        <Button variant="outline" size="sm" loading={pending} onClick={() => setStatus("FINISHED")}>
          Завершить
        </Button>
      )}
      <Button size="sm" loading={pending} onClick={generateBracket}>
        Сгенерировать сетку
      </Button>
    </div>
  );
}
