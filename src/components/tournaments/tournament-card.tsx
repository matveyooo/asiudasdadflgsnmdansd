import Link from "next/link";
import { CalendarRange, Trophy, Users2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { formatDateRange, formatMoney } from "@/lib/utils";
import type { Tournament, TournamentTeam } from "@prisma/client";

type Item = Tournament & {
  _count?: { participants: number };
  participants?: TournamentTeam[];
};

const statusTone = {
  DRAFT: { tone: "neutral" as const, label: "Черновик" },
  ANNOUNCED: { tone: "info" as const, label: "Анонс" },
  REGISTRATION: { tone: "brand" as const, label: "Регистрация" },
  ONGOING: { tone: "success" as const, label: "Идёт" },
  FINISHED: { tone: "neutral" as const, label: "Завершён" },
  CANCELLED: { tone: "danger" as const, label: "Отменён" },
};

export function TournamentCard({ item }: { item: Item }) {
  const s = statusTone[item.status];
  return (
    <Link
      href={`/tournaments/${item.slug}` as never}
      className="group relative block overflow-hidden rounded-xl2 border border-bg-line bg-bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-500/40 hover:shadow-glow-sm"
    >
      <ImagePlaceholder aspect="16/8" rounded="rounded-none" className="border-0 border-b border-bg-line" />
      <div className="absolute left-4 top-4">
        <Badge tone={s.tone} dot={item.status === "ONGOING" || item.status === "REGISTRATION"}>
          {s.label}
        </Badge>
      </div>
      <div className="absolute right-4 top-4">
        <span className="chip">{item.game}</span>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="truncate font-display text-lg font-semibold tracking-tight text-fg">
              {item.name}
            </h3>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-fg-muted">
              <CalendarRange className="h-3.5 w-3.5" />
              {formatDateRange(item.startsAt, item.endsAt)}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="panel-soft p-3">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-fg-dim">
              <Trophy className="h-3 w-3" />
              Приз
            </div>
            <div className="mt-1 font-display text-sm font-semibold text-fg">
              {item.prizePool > 0 ? formatMoney(item.prizePool, item.currency) : "—"}
            </div>
          </div>
          <div className="panel-soft p-3">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-fg-dim">
              <Users2 className="h-3 w-3" />
              Команды
            </div>
            <div className="mt-1 font-display text-sm font-semibold text-fg">
              {item._count?.participants ?? item.participants?.length ?? 0} / {item.maxTeams}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
