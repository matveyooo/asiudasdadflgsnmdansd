import Link from "next/link";
import { prisma } from "@/lib/db";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminTeamsPage() {
  const teams = await prisma.team.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      manager: { select: { displayName: true, email: true } },
      _count: { select: { members: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
          admin · teams
        </div>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">
          Команды
        </h1>
      </div>

      {teams.length === 0 ? (
        <div className="panel p-6 text-sm text-fg-muted">Команд ещё нет.</div>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Название</TH>
              <TH>Тег</TH>
              <TH>Менеджер</TH>
              <TH>Состав</TH>
              <TH>Rating</TH>
              <TH>Создана</TH>
              <TH></TH>
            </TR>
          </THead>
          <tbody>
            {teams.map((t) => (
              <TR key={t.id}>
                <TD>
                  <div className="font-medium text-fg">{t.name}</div>
                  <div className="text-xs text-fg-muted">{t.slug}</div>
                </TD>
                <TD className="font-mono">{t.tag}</TD>
                <TD>
                  <div className="text-sm text-fg">{t.manager.displayName}</div>
                  <div className="text-xs text-fg-muted">{t.manager.email}</div>
                </TD>
                <TD className="font-mono">{t._count.members}</TD>
                <TD className="font-mono">{t.rating}</TD>
                <TD className="text-fg-muted">{formatDate(t.createdAt)}</TD>
                <TD className="text-right">
                  <Link
                    href={`/teams/${t.slug}` as never}
                    className="text-xs text-fg-muted hover:text-brand-200"
                  >
                    Открыть →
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
