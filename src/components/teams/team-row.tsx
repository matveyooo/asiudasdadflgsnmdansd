import Link from "next/link";
import { LogoPlaceholder } from "@/components/ui/image-placeholder";
import type { Team } from "@prisma/client";
import { cn } from "@/lib/utils";

export function TeamRatingRow({
  rank,
  team,
}: {
  rank: number;
  team: Team & { _count?: { members: number } };
}) {
  const winrate =
    team.wins + team.losses > 0
      ? Math.round((team.wins / (team.wins + team.losses)) * 100)
      : 0;

  return (
    <Link
      href={`/teams/${team.slug}` as never}
      className="flex items-center gap-4 rounded-lg border border-transparent px-3 py-2.5 transition-colors hover:border-bg-line hover:bg-bg-elev/50"
    >
      <span
        className={cn(
          "w-6 text-center font-mono text-sm",
          rank <= 3 ? "text-brand-300" : "text-fg-dim",
        )}
      >
        {String(rank).padStart(2, "0")}
      </span>
      <LogoPlaceholder size={36} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium text-fg">{team.name}</span>
          <span className="chip">{team.tag}</span>
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-fg-muted">
          <span>{team.city ?? "—"}</span>
          <span className="text-fg-dim">·</span>
          <span>{team._count?.members ?? 0} игроков</span>
        </div>
      </div>
      <div className="hidden w-20 text-right sm:block">
        <div className="text-xs text-fg-dim">WR</div>
        <div className="font-mono text-sm text-fg">{winrate}%</div>
      </div>
      <div className="w-20 text-right">
        <div className="text-xs text-fg-dim">Rating</div>
        <div className="font-mono text-sm font-semibold text-fg">{team.rating}</div>
      </div>
    </Link>
  );
}
