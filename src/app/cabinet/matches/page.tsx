import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentSession } from "@/lib/session";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CabinetMatchesPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  // All matches involving teams the user manages or plays for
  const managedTeamIds = (
    await prisma.team.findMany({
      where: { managerId: session.userId },
      select: { id: true },
    })
  ).map((t) => t.id);

  const player = await prisma.player.findUnique({
    where: { userId: session.userId },
    include: { memberships: { where: { leftAt: null }, select: { teamId: true } } },
  });

  const teamIds = new Set<string>([
    ...managedTeamIds,
    ...(player?.memberships.map((m) => m.teamId) ?? []),
  ]);
  const ids = [...teamIds];

  const matches = ids.length
    ? await prisma.match.findMany({
        where: {
          OR: [{ homeTeamId: { in: ids } }, { awayTeamId: { in: ids } }],
        },
        include: {
          homeTeam: true,
          awayTeam: true,
          tournament: { select: { slug: true, name: true } },
        },
        orderBy: [{ scheduledAt: "desc" }, { createdAt: "desc" }],
        take: 50,
      })
    : [];

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
          История
        </div>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
          Матчи
        </h1>
      </div>
      {matches.length === 0 ? (
        <div className="panel p-6 text-sm text-fg-muted">
          У ваших команд пока нет матчей.
        </div>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Турнир</TH>
              <TH>Раунд</TH>
              <TH>Матч</TH>
              <TH>Счёт</TH>
              <TH>Дата</TH>
              <TH>Статус</TH>
            </TR>
          </THead>
          <tbody>
            {matches.map((m) => (
              <TR key={m.id}>
                <TD>
                  <Link
                    href={`/tournaments/${m.tournament.slug}` as never}
                    className="hover:text-brand-200"
                  >
                    {m.tournament.name}
                  </Link>
                </TD>
                <TD className="text-fg-muted">R{m.round}</TD>
                <TD>
                  {m.homeTeam?.tag ?? "TBD"} vs {m.awayTeam?.tag ?? "TBD"}
                </TD>
                <TD className="font-mono">
                  {m.homeScore}–{m.awayScore}
                </TD>
                <TD className="text-fg-muted">
                  {m.scheduledAt ? formatDate(m.scheduledAt) : "—"}
                </TD>
                <TD>
                  <Badge
                    tone={
                      m.status === "FINISHED"
                        ? "success"
                        : m.status === "LIVE"
                          ? "brand"
                          : "neutral"
                    }
                  >
                    {m.status}
                  </Badge>
                </TD>
              </TR>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
