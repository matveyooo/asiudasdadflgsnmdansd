import Link from "next/link";
import { Swords, Trophy, Users2, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CabinetOverview() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  const [player, teams, upcoming] = await Promise.all([
    prisma.player.findUnique({
      where: { userId: session.userId },
      include: { memberships: { where: { leftAt: null }, include: { team: true } } },
    }),
    prisma.team.findMany({
      where: { managerId: session.userId },
      take: 5,
      include: { _count: { select: { members: true } } },
    }),
    prisma.tournament.findMany({
      where: { status: { in: ["ANNOUNCED", "REGISTRATION", "ONGOING"] } },
      orderBy: { startsAt: "asc" },
      take: 4,
    }),
  ]);

  const games = (player?.wins ?? 0) + (player?.losses ?? 0);
  const wr = games > 0 ? Math.round(((player?.wins ?? 0) / games) * 100) : 0;

  return (
    <div className="space-y-8">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
          Обзор
        </div>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
          Добро пожаловать, {session.name}
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Tile
          label="Ваш рейтинг"
          value={player?.rating ?? "—"}
          mono
          icon={<Trophy className="h-4 w-4 text-brand-300" />}
        />
        <Tile label="Винрейт" value={games > 0 ? `${wr}%` : "—"} />
        <Tile
          label="Команды"
          value={teams.length + (player?.memberships.length ?? 0)}
          icon={<Users2 className="h-4 w-4 text-brand-300" />}
        />
        <Tile
          label="Матчей"
          value={games}
          icon={<Swords className="h-4 w-4 text-brand-300" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 font-display text-lg font-semibold">Мои команды</h2>
          <div className="panel p-2">
            {teams.length === 0 && (player?.memberships.length ?? 0) === 0 ? (
              <div className="p-5 text-sm text-fg-muted">
                Вы не состоите ни в одной команде.{" "}
                <Link href="/cabinet/team" className="text-brand-300 hover:text-brand-200">
                  Создать команду →
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-bg-line">
                {teams.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/teams/${t.slug}` as never}
                      className="flex items-center justify-between px-3 py-2.5 hover:bg-bg-elev/40"
                    >
                      <div>
                        <div className="text-sm text-fg">{t.name}</div>
                        <div className="text-xs text-fg-muted">
                          {t._count.members} игроков · менеджер
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-fg-dim" />
                    </Link>
                  </li>
                ))}
                {player?.memberships.map((m) => (
                  <li key={m.id}>
                    <Link
                      href={`/teams/${m.team.slug}` as never}
                      className="flex items-center justify-between px-3 py-2.5 hover:bg-bg-elev/40"
                    >
                      <div>
                        <div className="text-sm text-fg">{m.team.name}</div>
                        <div className="text-xs text-fg-muted">
                          {m.role} · игрок
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-fg-dim" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div>
          <h2 className="mb-3 font-display text-lg font-semibold">
            Актуальные турниры
          </h2>
          <div className="panel p-2">
            {upcoming.length === 0 ? (
              <div className="p-5 text-sm text-fg-muted">
                Сейчас нет активных турниров.
              </div>
            ) : (
              <ul className="divide-y divide-bg-line">
                {upcoming.map((t) => (
                  <li key={t.id}>
                    <Link
                      href={`/tournaments/${t.slug}` as never}
                      className="flex items-center justify-between px-3 py-2.5 hover:bg-bg-elev/40"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm text-fg">{t.name}</div>
                        <div className="text-xs text-fg-muted">
                          {formatDate(t.startsAt)} · {t.game}
                        </div>
                      </div>
                      <Badge tone={t.status === "ONGOING" ? "success" : "brand"}>
                        {t.status}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Tile({
  label,
  value,
  mono,
  icon,
}: {
  label: string;
  value: string | number;
  mono?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div className="panel p-5">
      <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-fg-dim">
        {icon}
        {label}
      </div>
      <div
        className={`mt-1 font-display text-2xl font-semibold text-fg ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}
