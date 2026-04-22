import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminTournaments() {
  const list = await prisma.tournament.findMany({
    orderBy: { startsAt: "desc" },
    include: { _count: { select: { participants: true, matches: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
            admin · tournaments
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">
            Турниры
          </h1>
        </div>
        <Link href="/admin/tournaments/new">
          <Button>
            <Plus className="h-4 w-4" />
            Новый турнир
          </Button>
        </Link>
      </div>

      {list.length === 0 ? (
        <div className="panel p-6 text-sm text-fg-muted">
          Турниров ещё нет.
        </div>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Название</TH>
              <TH>Статус</TH>
              <TH>Формат</TH>
              <TH>Команды</TH>
              <TH>Начало</TH>
              <TH className="text-right">Действия</TH>
            </TR>
          </THead>
          <tbody>
            {list.map((t) => (
              <TR key={t.id}>
                <TD>
                  <div className="font-medium text-fg">{t.name}</div>
                  <div className="text-xs text-fg-muted">{t.slug}</div>
                </TD>
                <TD>
                  <Badge
                    tone={
                      t.status === "ONGOING"
                        ? "success"
                        : t.status === "REGISTRATION"
                          ? "brand"
                          : t.status === "FINISHED"
                            ? "neutral"
                            : "info"
                    }
                  >
                    {t.status}
                  </Badge>
                </TD>
                <TD className="text-fg-muted">{t.format}</TD>
                <TD className="font-mono">
                  {t._count.participants} / {t.maxTeams}
                </TD>
                <TD className="text-fg-muted">{formatDate(t.startsAt)}</TD>
                <TD className="text-right">
                  <Link
                    href={`/admin/tournaments/${t.id}` as never}
                    className="text-xs text-fg-muted hover:text-brand-200"
                  >
                    Управлять →
                  </Link>
                </TD>
              </TR>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
