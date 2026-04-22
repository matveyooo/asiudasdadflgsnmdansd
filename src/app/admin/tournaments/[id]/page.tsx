import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { TournamentActions } from "@/components/admin/tournament-actions";
import { MatchScoreEditor } from "@/components/admin/match-editor";
import { formatDateRange } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminTournamentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await prisma.tournament.findUnique({
    where: { id },
    include: {
      participants: { include: { team: true }, orderBy: { seed: "asc" } },
      matches: {
        orderBy: [{ round: "asc" }, { position: "asc" }],
        include: { homeTeam: true, awayTeam: true },
      },
    },
  });
  if (!t) notFound();

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
            admin · tournament
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">
            {t.name}
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            {formatDateRange(t.startsAt, t.endsAt)} · {t.game} · {t.format}
          </p>
        </div>
        <Link
          href={`/tournaments/${t.slug}` as never}
          className="text-xs text-fg-muted hover:text-fg"
        >
          Открыть публичную страницу →
        </Link>
      </div>

      <div className="panel p-5">
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="brand" dot>
            {t.status}
          </Badge>
          <span className="text-sm text-fg-muted">
            {t.participants.length} / {t.maxTeams} команд
          </span>
        </div>
        <div className="mt-4">
          <TournamentActions tournamentId={t.id} status={t.status} />
        </div>
      </div>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold">Участники</h2>
        {t.participants.length === 0 ? (
          <div className="panel p-6 text-sm text-fg-muted">
            Команды ещё не зарегистрированы.
          </div>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH className="w-10">#</TH>
                <TH>Команда</TH>
                <TH>Город</TH>
                <TH>Seed</TH>
                <TH>Check-in</TH>
              </TR>
            </THead>
            <tbody>
              {t.participants.map((p, i) => (
                <TR key={p.id}>
                  <TD className="w-10 font-mono text-fg-dim">{i + 1}</TD>
                  <TD>{p.team.name}</TD>
                  <TD className="text-fg-muted">{p.team.city ?? "—"}</TD>
                  <TD className="font-mono">{p.seed ?? "—"}</TD>
                  <TD>
                    {p.checkedIn ? (
                      <Badge tone="success" dot>
                        Готов
                      </Badge>
                    ) : (
                      <Badge tone="neutral">Ожидает</Badge>
                    )}
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>
        )}
      </section>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold">Матчи</h2>
        {t.matches.length === 0 ? (
          <div className="panel p-6 text-sm text-fg-muted">
            Сетка ещё не сгенерирована.
          </div>
        ) : (
          <div className="panel divide-y divide-bg-line">
            {t.matches.map((m) => (
              <div key={m.id} className="px-4 py-3">
                <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-wider text-fg-dim">
                  <span>R{m.round}</span>
                  <span className="text-fg-dim">·</span>
                  <span>#{m.position + 1}</span>
                  <Badge
                    tone={
                      m.status === "FINISHED"
                        ? "success"
                        : m.status === "LIVE"
                          ? "brand"
                          : "neutral"
                    }
                    className="ml-auto"
                  >
                    {m.status}
                  </Badge>
                </div>
                {m.homeTeam && m.awayTeam ? (
                  <MatchScoreEditor
                    matchId={m.id}
                    initialHome={m.homeScore}
                    initialAway={m.awayScore}
                    finished={m.status === "FINISHED"}
                    homeLabel={m.homeTeam.tag}
                    awayLabel={m.awayTeam.tag}
                  />
                ) : (
                  <div className="text-xs text-fg-muted">
                    Ожидание команд: {m.homeTeam?.tag ?? "TBD"} vs {m.awayTeam?.tag ?? "TBD"}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
