import { notFound } from "next/navigation";
import Link from "next/link";
import { MapPin, Shield, Swords } from "lucide-react";
import { prisma } from "@/lib/db";
import { Section } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { ImagePlaceholder, LogoPlaceholder, AvatarPlaceholder } from "@/components/ui/image-placeholder";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { formatDate } from "@/lib/utils";

export const revalidate = 60;

const memberRoleLabel = {
  CAPTAIN: "Капитан",
  PLAYER: "Игрок",
  SUBSTITUTE: "Запасной",
  COACH: "Тренер",
  MANAGER: "Менеджер",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = await prisma.team.findUnique({ where: { slug } });
  return { title: t?.name ?? "Команда" };
}

export default async function TeamPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const team = await prisma.team.findUnique({
    where: { slug },
    include: {
      members: {
        where: { leftAt: null },
        include: { player: true },
        orderBy: { joinedAt: "asc" },
      },
      participations: {
        include: { tournament: true },
        orderBy: { registeredAt: "desc" },
        take: 10,
      },
    },
  });
  if (!team) notFound();

  const games = team.wins + team.losses;
  const winrate = games > 0 ? Math.round((team.wins / games) * 100) : 0;

  return (
    <>
      <section className="relative overflow-hidden border-b border-bg-line">
        <div className="absolute inset-0 bg-radial-brand opacity-60" aria-hidden />
        <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b" aria-hidden />
        <div className="container-pl relative grid grid-cols-12 gap-6 py-14">
          <div className="col-span-12 flex items-center gap-5 lg:col-span-8">
            <div className="relative">
              <LogoPlaceholder size={96} className="h-24 w-24 rounded-xl2" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge tone="brand">{team.tag}</Badge>
                <span className="chip">{team.game}</span>
                {team.city ? (
                  <span className="inline-flex items-center gap-1 text-xs text-fg-muted">
                    <MapPin className="h-3.5 w-3.5" />
                    {team.city}
                  </span>
                ) : null}
              </div>
              <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-fg">
                {team.name}
              </h1>
              {team.description ? (
                <p className="mt-3 max-w-2xl text-sm text-fg-muted">{team.description}</p>
              ) : null}
            </div>
          </div>

          <aside className="col-span-12 lg:col-span-4">
            <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl2 border border-bg-line bg-bg-line">
              <Metric label="Rating" value={team.rating} mono />
              <Metric label="Wins" value={team.wins} />
              <Metric label="WR" value={`${winrate}%`} />
            </div>
          </aside>
        </div>
      </section>

      <Section>
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 xl:col-span-8">
            <h2 className="mb-4 font-display text-xl font-semibold tracking-tight">
              Ростер
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {team.members.length === 0 ? (
                <div className="panel p-6 text-sm text-fg-muted sm:col-span-2">
                  В команде пока нет активных игроков.
                </div>
              ) : (
                team.members.map((m) => (
                  <Link
                    key={m.id}
                    href={`/players/${m.player.id}` as never}
                    className="panel flex items-center gap-3 p-4 transition-colors hover:border-brand-500/40"
                  >
                    <AvatarPlaceholder size={44} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium text-fg">
                          {m.player.nickname}
                        </span>
                        {m.role === "CAPTAIN" ? <Shield className="h-3.5 w-3.5 text-brand-300" /> : null}
                      </div>
                      <div className="text-xs text-fg-muted">
                        {memberRoleLabel[m.role]} · с {formatDate(m.joinedAt)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] uppercase tracking-wider text-fg-dim">K/D</div>
                      <div className="font-mono text-sm text-fg">
                        {m.player.deaths > 0
                          ? (m.player.kills / m.player.deaths).toFixed(2)
                          : "—"}
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="col-span-12 xl:col-span-4">
            <h2 className="mb-4 font-display text-xl font-semibold tracking-tight">
              Участие в турнирах
            </h2>
            {team.participations.length === 0 ? (
              <div className="panel p-6 text-sm text-fg-muted">Пока нет участий.</div>
            ) : (
              <Table>
                <THead>
                  <TR>
                    <TH>Турнир</TH>
                    <TH>Место</TH>
                  </TR>
                </THead>
                <tbody>
                  {team.participations.map((p) => (
                    <TR key={p.id}>
                      <TD>
                        <Link
                          href={`/tournaments/${p.tournament.slug}` as never}
                          className="inline-flex items-center gap-2 hover:text-brand-200"
                        >
                          <Swords className="h-3.5 w-3.5 text-brand-300" />
                          <span className="truncate">{p.tournament.name}</span>
                        </Link>
                      </TD>
                      <TD className="font-mono text-fg-muted">
                        {p.placement ? `#${p.placement}` : "—"}
                      </TD>
                    </TR>
                  ))}
                </tbody>
              </Table>
            )}
          </div>
        </div>

        <div className="mt-12">
          <ImagePlaceholder aspect="12/3" label="Team cover" />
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
