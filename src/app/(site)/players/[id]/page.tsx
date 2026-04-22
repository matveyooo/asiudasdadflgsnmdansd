import { notFound } from "next/navigation";
import Link from "next/link";
import { MapPin, Calendar, Target } from "lucide-react";
import { prisma } from "@/lib/db";
import { Section } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { AvatarPlaceholder, LogoPlaceholder } from "@/components/ui/image-placeholder";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { formatDate } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const p = await prisma.player.findUnique({ where: { id } });
  return { title: p?.nickname ?? "Игрок" };
}

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const player = await prisma.player.findUnique({
    where: { id },
    include: {
      user: { select: { displayName: true, createdAt: true } },
      memberships: {
        include: { team: true },
        orderBy: { joinedAt: "desc" },
      },
    },
  });
  if (!player) notFound();

  const games = player.wins + player.losses;
  const wr = games > 0 ? Math.round((player.wins / games) * 100) : 0;
  const kd = player.deaths > 0 ? (player.kills / player.deaths).toFixed(2) : "—";
  const hsRate = player.kills > 0 ? Math.round((player.headshots / player.kills) * 100) : 0;
  const activeTeam = player.memberships.find((m) => !m.leftAt)?.team;

  return (
    <>
      <section className="relative overflow-hidden border-b border-bg-line">
        <div className="absolute inset-0 bg-radial-brand opacity-60" aria-hidden />
        <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b" aria-hidden />
        <div className="container-pl relative grid grid-cols-12 gap-6 py-14">
          <div className="col-span-12 flex items-center gap-5 lg:col-span-7">
            <AvatarPlaceholder size={112} className="h-28 w-28" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge tone="brand">{player.game}</Badge>
                {activeTeam ? (
                  <Link
                    href={`/teams/${activeTeam.slug}` as never}
                    className="chip hover:text-fg"
                  >
                    {activeTeam.tag}
                  </Link>
                ) : (
                  <span className="chip">Free agent</span>
                )}
                {player.city ? (
                  <span className="inline-flex items-center gap-1 text-xs text-fg-muted">
                    <MapPin className="h-3.5 w-3.5" />
                    {player.city}
                  </span>
                ) : null}
              </div>
              <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-fg">
                {player.nickname}
              </h1>
              <p className="mt-1 text-sm text-fg-muted">
                {player.realName ?? player.user.displayName}
              </p>
              {player.bio ? (
                <p className="mt-4 max-w-2xl text-sm text-fg-muted">{player.bio}</p>
              ) : null}
              <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-fg-dim">
                <Calendar className="h-3.5 w-3.5" />в ProloG с{" "}
                {formatDate(player.user.createdAt)}
              </p>
            </div>
          </div>

          <aside className="col-span-12 lg:col-span-5">
            <div className="grid grid-cols-4 gap-px overflow-hidden rounded-xl2 border border-bg-line bg-bg-line">
              <Metric label="Rating" value={player.rating} mono />
              <Metric label="K/D" value={kd} mono />
              <Metric label="HS %" value={`${hsRate}%`} />
              <Metric label="Winrate" value={`${wr}%`} />
            </div>
          </aside>
        </div>
      </section>

      <Section>
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 xl:col-span-8">
            <h2 className="mb-4 font-display text-xl font-semibold tracking-tight">
              История выступлений
            </h2>
            {player.memberships.length === 0 ? (
              <div className="panel p-6 text-sm text-fg-muted">
                Игрок ещё не состоял ни в одной команде.
              </div>
            ) : (
              <Table>
                <THead>
                  <TR>
                    <TH>Команда</TH>
                    <TH>Роль</TH>
                    <TH>Период</TH>
                    <TH>Статус</TH>
                  </TR>
                </THead>
                <tbody>
                  {player.memberships.map((m) => (
                    <TR key={m.id}>
                      <TD>
                        <Link
                          href={`/teams/${m.team.slug}` as never}
                          className="inline-flex items-center gap-2 hover:text-brand-200"
                        >
                          <LogoPlaceholder size={24} />
                          <span className="truncate">{m.team.name}</span>
                        </Link>
                      </TD>
                      <TD className="text-fg-muted">{m.role}</TD>
                      <TD className="text-fg-muted">
                        {formatDate(m.joinedAt)}
                        {m.leftAt ? ` — ${formatDate(m.leftAt)}` : " — н. в."}
                      </TD>
                      <TD>
                        {m.leftAt ? (
                          <Badge tone="neutral">Завершено</Badge>
                        ) : (
                          <Badge tone="success" dot>
                            Актив
                          </Badge>
                        )}
                      </TD>
                    </TR>
                  ))}
                </tbody>
              </Table>
            )}
          </div>

          <div className="col-span-12 xl:col-span-4">
            <h2 className="mb-4 font-display text-xl font-semibold tracking-tight">
              Статистика
            </h2>
            <div className="panel p-5">
              <ul className="space-y-3 text-sm">
                <StatLine label="Матчей сыграно" value={games} />
                <StatLine label="Побед" value={player.wins} />
                <StatLine label="Поражений" value={player.losses} />
                <StatLine label="Убийств" value={player.kills} />
                <StatLine label="Смертей" value={player.deaths} />
                <StatLine
                  label="Хедшотов"
                  value={
                    <span className="inline-flex items-center gap-1.5">
                      <Target className="h-3.5 w-3.5 text-brand-300" />
                      {player.headshots}
                    </span>
                  }
                />
              </ul>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}

function Metric({
  label,
  value,
  mono,
}: {
  label: string;
  value: string | number;
  mono?: boolean;
}) {
  return (
    <div className="bg-bg-card px-4 py-5">
      <div className="text-[10px] uppercase tracking-wider text-fg-dim">{label}</div>
      <div
        className={`mt-1 font-display text-xl font-semibold text-fg ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function StatLine({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <li className="flex items-center justify-between">
      <span className="text-fg-muted">{label}</span>
      <span className="font-mono text-fg">{value}</span>
    </li>
  );
}
