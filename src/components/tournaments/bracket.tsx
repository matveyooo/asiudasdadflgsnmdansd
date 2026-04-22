import { cn } from "@/lib/utils";
import { LogoPlaceholder } from "@/components/ui/image-placeholder";
import type { Match, MatchStatus, Team } from "@prisma/client";

type BracketMatch = Match & {
  homeTeam: Team | null;
  awayTeam: Team | null;
};

export function Bracket({ matches }: { matches: BracketMatch[] }) {
  if (matches.length === 0) {
    return (
      <div className="panel p-8 text-center text-sm text-fg-muted">
        Турнирная сетка пока не сгенерирована.
      </div>
    );
  }

  const byRound = new Map<number, BracketMatch[]>();
  for (const m of matches) {
    const list = byRound.get(m.round) ?? [];
    list.push(m);
    byRound.set(m.round, list);
  }
  for (const list of byRound.values()) list.sort((a, b) => a.position - b.position);
  const rounds = [...byRound.keys()].sort((a, b) => a - b);

  return (
    <div className="w-full overflow-x-auto">
      <div className="flex min-w-max gap-6 py-4">
        {rounds.map((r) => {
          const list = byRound.get(r)!;
          return (
            <div key={r} className="flex min-w-[260px] flex-col">
              <div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-wider text-fg-dim">
                <span className="h-px w-4 bg-brand-500/60" />
                {roundLabel(r, rounds.length)}
              </div>
              <div className="flex flex-1 flex-col justify-around gap-5">
                {list.map((m) => (
                  <MatchCard key={m.id} match={m} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MatchCard({ match }: { match: BracketMatch }) {
  const winnerIsHome = match.winnerTeamId === match.homeTeamId;
  const winnerIsAway = match.winnerTeamId === match.awayTeamId;

  return (
    <div className="panel p-0 overflow-hidden">
      <div className="flex items-center justify-between border-b border-bg-line px-3 py-1.5 text-[10px] uppercase tracking-wider text-fg-dim">
        <span>Match #{match.position + 1}</span>
        <StatusDot status={match.status} />
      </div>
      <TeamRow
        team={match.homeTeam}
        score={match.homeScore}
        winner={winnerIsHome}
        faded={match.winnerTeamId !== null && !winnerIsHome}
      />
      <div className="h-px bg-bg-line" />
      <TeamRow
        team={match.awayTeam}
        score={match.awayScore}
        winner={winnerIsAway}
        faded={match.winnerTeamId !== null && !winnerIsAway}
      />
    </div>
  );
}

function TeamRow({
  team,
  score,
  winner,
  faded,
}: {
  team: Team | null;
  score: number;
  winner: boolean;
  faded: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 px-3 py-2.5 transition-colors",
        winner && "bg-brand-500/6",
        faded && "opacity-60",
      )}
    >
      <LogoPlaceholder size={24} />
      <span
        className={cn(
          "flex-1 truncate text-sm",
          team ? "text-fg" : "text-fg-dim",
          winner && "font-semibold text-white",
        )}
      >
        {team?.name ?? "TBD"}
      </span>
      {team ? <span className="chip">{team.tag}</span> : null}
      <span
        className={cn(
          "w-7 text-right font-mono text-sm tabular-nums",
          winner ? "text-white" : "text-fg-muted",
        )}
      >
        {team ? score : "—"}
      </span>
    </div>
  );
}

function StatusDot({ status }: { status: MatchStatus }) {
  const tones: Record<MatchStatus, string> = {
    SCHEDULED: "bg-fg-dim",
    LIVE: "bg-brand-400 animate-pulseGlow",
    FINISHED: "bg-success",
    WALKOVER: "bg-warn",
    CANCELLED: "bg-danger",
  };
  const labels: Record<MatchStatus, string> = {
    SCHEDULED: "Scheduled",
    LIVE: "Live",
    FINISHED: "Final",
    WALKOVER: "Walkover",
    CANCELLED: "Cancelled",
  };
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("h-1.5 w-1.5 rounded-full", tones[status])} />
      {labels[status]}
    </span>
  );
}

function roundLabel(round: number, total: number): string {
  const fromEnd = total - round;
  if (fromEnd === 0) return "Финал";
  if (fromEnd === 1) return "Полуфинал";
  if (fromEnd === 2) return "Четвертьфинал";
  return `Раунд ${round}`;
}
