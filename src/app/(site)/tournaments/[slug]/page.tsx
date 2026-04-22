import { notFound } from "next/navigation";
import Link from "next/link";
import { CalendarRange, MapPin, Swords, Users2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { Section } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { Bracket } from "@/components/tournaments/bracket";
import { ImagePlaceholder, LogoPlaceholder } from "@/components/ui/image-placeholder";
import { formatDateRange, formatMoney } from "@/lib/utils";

export const revalidate = 30;

const statusTone = {
  DRAFT: { tone: "neutral" as const, label: "Черновик" },
  ANNOUNCED: { tone: "info" as const, label: "Анонс" },
  REGISTRATION: { tone: "brand" as const, label: "Регистрация открыта" },
  ONGOING: { tone: "success" as const, label: "Идёт" },
  FINISHED: { tone: "neutral" as const, label: "Завершён" },
  CANCELLED: { tone: "danger" as const, label: "Отменён" },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = await prisma.tournament.findUnique({ where: { slug } });
  return { title: t?.name ?? "Турнир" };
}

export default async function TournamentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tournament = await prisma.tournament.findUnique({
    where: { slug },
    include: {
      participants: { include: { team: true }, orderBy: { seed: "asc" } },
      matches: {
        orderBy: [{ round: "asc" }, { position: "asc" }],
        include: { homeTeam: true, awayTeam: true },
      },
    },
  });
  if (!tournament) notFound();

  const st = statusTone[tournament.status];

  return (
    <>
      <section className="relative overflow-hidden border-b border-bg-line">
        <div className="absolute inset-0 bg-radial-brand opacity-60" aria-hidden />
        <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b" aria-hidden />
        <div className="container-pl relative grid grid-cols-12 gap-6 py-14">
          <div className="col-span-12 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge tone={st.tone} dot={tournament.status === "ONGOING" || tournament.status === "REGISTRATION"}>
                {st.label}
              </Badge>
              <span className="chip">{tournament.game}</span>
              <span className="chip">{tournament.format.replaceAll("_", " ")}</span>
            </div>
            <h1 className="mt-4 font-display text-[40px] font-bold leading-tight tracking-tight text-fg md:text-[56px]">
              {tournament.name}
            </h1>
            <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-fg-muted">
              <span className="inline-flex items-center gap-1.5">
                <CalendarRange className="h-4 w-4 text-brand-300" />
                {formatDateRange(tournament.startsAt, tournament.endsAt)}
              </span>
              {tournament.city ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-brand-300" />
                  {tournament.city}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <Users2 className="h-4 w-4 text-brand-300" />
                {tournament.participants.length} / {tournament.maxTeams}
              </span>
            </p>

            {tournament.description ? (
              <p className="mt-6 max-w-3xl text-[15px] leading-relaxed text-fg-muted">
                {tournament.description}
              </p>
            ) : null}
          </div>

          <aside className="col-span-12 lg:col-span-4">
            <div className="panel overflow-hidden p-0">
              <ImagePlaceholder aspect="16/9" rounded="rounded-none" className="border-0 border-b border-bg-line" />
              <dl className="grid grid-cols-2 divide-x divide-bg-line border-b border-bg-line">
                <div className="p-4">
                  <dt className="text-[11px] uppercase tracking-wider text-fg-dim">Призовой фонд</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-fg">
                    {tournament.prizePool > 0
                      ? formatMoney(tournament.prizePool, tournament.currency)
                      : "—"}
                  </dd>
                </div>
                <div className="p-4">
                  <dt className="text-[11px] uppercase tracking-wider text-fg-dim">Формат</dt>
                  <dd className="mt-1 font-display text-lg font-semibold text-fg">
                    {tournament.teamSize}×{tournament.teamSize}
                  </dd>
                </div>
              </dl>
              <div className="p-4">
                <div className="text-[11px] uppercase tracking-wider text-fg-dim">
                  Регистрация
                </div>
                <div className="mt-1 text-sm text-fg">
                  {tournament.registrationOpensAt && tournament.registrationClosesAt
                    ? formatDateRange(tournament.registrationOpensAt, tournament.registrationClosesAt)
                    : "По расписанию ассоциации"}
                </div>
                <Link
                  href="/cabinet/team"
                  className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white shadow-glow-sm transition hover:bg-brand-400 hover:shadow-glow"
                >
                  Заявить команду
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <Section>
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 xl:col-span-8">
            <div className="mb-5 flex items-end justify-between">
              <h2 className="font-display text-xl font-semibold tracking-tight text-fg">
                Сетка турнира
              </h2>
              <span className="text-xs text-fg-dim">
                {tournament.format.replaceAll("_", " ")}
              </span>
            </div>
            <div className="panel p-4">
              <Bracket matches={tournament.matches} />
            </div>
          </div>

          <div className="col-span-12 xl:col-span-4">
            <div className="mb-5 flex items-end justify-between">
              <h2 className="font-display text-xl font-semibold tracking-tight text-fg">
                Участники
              </h2>
              <span className="text-xs text-fg-dim">
                {tournament.participants.length} / {tournament.maxTeams}
              </span>
            </div>
            <div className="panel p-2">
              {tournament.participants.length === 0 ? (
                <div className="p-6 text-sm text-fg-muted">
                  Пока никто не зарегистрировался.
                </div>
              ) : (
                <ul className="divide-y divide-bg-line">
                  {tournament.participants.map((p) => (
                    <li key={p.id}>
                      <Link
                        href={`/teams/${p.team.slug}` as never}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-bg-elev/50"
                      >
                        <span className="w-5 font-mono text-xs text-fg-dim">
                          {p.seed ?? "—"}
                        </span>
                        <LogoPlaceholder size={28} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm text-fg">{p.team.name}</div>
                          <div className="text-xs text-fg-muted">
                            {p.team.city ?? "—"} · {p.team.tag}
                          </div>
                        </div>
                        {p.checkedIn ? (
                          <Badge tone="success" dot>
                            Готов
                          </Badge>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-6 mb-3 flex items-end justify-between">
              <h2 className="font-display text-xl font-semibold tracking-tight text-fg">
                Матчи
              </h2>
              <Swords className="h-4 w-4 text-brand-300" />
            </div>
            <div className="panel p-2">
              <ul className="divide-y divide-bg-line">
                {tournament.matches.slice(0, 6).map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between px-3 py-2.5 text-xs"
                  >
                    <span className="text-fg-muted">
                      R{m.round} · #{m.position + 1}
                    </span>
                    <span className="flex items-center gap-2 text-fg">
                      <span className="truncate">{m.homeTeam?.tag ?? "TBD"}</span>
                      <span className="font-mono text-fg-dim">
                        {m.homeScore}–{m.awayScore}
                      </span>
                      <span className="truncate">{m.awayTeam?.tag ?? "TBD"}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
