import { prisma } from "@/lib/db";
import { Hero } from "@/components/home/hero";
import { Section, SectionHeader } from "@/components/ui/section";
import { TournamentCard } from "@/components/tournaments/tournament-card";
import { TeamRatingRow } from "@/components/teams/team-row";
import { NewsStrip } from "@/components/home/news-strip";
import { PartnersStrip } from "@/components/home/partners";
import { JoinCTA } from "@/components/home/cta";

export const revalidate = 30;

export default async function HomePage() {
  const [featured, upcoming, topTeams, news, partners, counts, prizeSum] =
    await Promise.all([
      prisma.tournament.findFirst({
        where: { status: { in: ["ONGOING", "REGISTRATION", "ANNOUNCED"] } },
        orderBy: { startsAt: "asc" },
      }),
      prisma.tournament.findMany({
        where: { status: { in: ["REGISTRATION", "ANNOUNCED", "ONGOING"] } },
        orderBy: { startsAt: "asc" },
        take: 6,
        include: { _count: { select: { participants: true } } },
      }),
      prisma.team.findMany({
        orderBy: { rating: "desc" },
        take: 8,
        include: { _count: { select: { members: true } } },
      }),
      prisma.news.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 4,
      }),
      prisma.partner.findMany({ orderBy: { tier: "desc" }, take: 6 }),
      prisma.$transaction([
        prisma.player.count(),
        prisma.team.count(),
        prisma.tournament.count(),
      ]),
      prisma.tournament.aggregate({ _sum: { prizePool: true } }),
    ]);

  const [playersCount, teamsCount, tournamentsCount] = counts;
  const stats = {
    players: playersCount,
    teams: teamsCount,
    tournaments: tournamentsCount,
    prizePool: prizeSum._sum.prizePool ?? 0,
  };

  return (
    <>
      <Hero featured={featured} stats={stats} />

      <Section>
        <SectionHeader
          eyebrow="Календарь сезона"
          title="Ближайшие турниры"
          description="Открытая регистрация, анонсы и активные сетки — всё в одном месте."
          href="/tournaments"
          actionLabel="Все турниры"
        />
        {upcoming.length === 0 ? (
          <EmptyBlock
            title="Турниров пока нет"
            hint="Скоро тут появится расписание сезона 2026."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((t) => (
              <TournamentCard key={t.id} item={t} />
            ))}
          </div>
        )}
      </Section>

      <Section className="py-12 md:py-16">
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 lg:col-span-7">
            <SectionHeader
              eyebrow="Рейтинг"
              title="Топ команд ассоциации"
              description="Сводный ELO-рейтинг по итогам матчей сезона."
              href="/teams"
              actionLabel="Полный рейтинг"
            />
            <div className="panel p-2 md:p-3">
              {topTeams.length === 0 ? (
                <div className="p-6 text-sm text-fg-muted">
                  Рейтинг будет сформирован после первых матчей сезона.
                </div>
              ) : (
                <ol className="space-y-1">
                  {topTeams.map((team, i) => (
                    <li key={team.id}>
                      <TeamRatingRow rank={i + 1} team={team} />
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>

          <aside className="col-span-12 lg:col-span-5">
            <SectionHeader
              eyebrow="Трансляции"
              title="Главный эфир"
              description="Официальный стрим ассоциации и записи матчей."
            />
            <div className="panel overflow-hidden p-0">
              <div className="relative aspect-video w-full border-b border-bg-line bg-bg-elev">
                <div className="absolute inset-0 grid-bg opacity-60" aria-hidden />
                <div className="absolute inset-0 grid place-items-center">
                  <span className="chip">Video player</span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs text-fg-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-400 animate-pulseGlow" />
                  LIVE · 3 214 зрителей
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold text-fg">
                  ProloG Pro League · Groupstage Day 3
                </h3>
                <p className="mt-1 text-sm text-fg-muted">
                  TSK Esports vs SIB Collective · de_inferno
                </p>
              </div>
            </div>
          </aside>
        </div>
      </Section>

      <Section className="py-12 md:py-16">
        <SectionHeader
          eyebrow="Лента"
          title="Последние новости"
          description="Анонсы, разборы матчей, интервью и обновления регламента."
          href="/news"
          actionLabel="Все материалы"
        />
        {news.length === 0 ? (
          <EmptyBlock
            title="Новостей ещё нет"
            hint="Редакция готовит первые материалы сезона."
          />
        ) : (
          <NewsStrip items={news} />
        )}
      </Section>

      <Section className="py-12 md:py-16">
        <JoinCTA />
      </Section>

      <Section className="pb-20 pt-6">
        <SectionHeader
          eyebrow="Партнёры"
          title="С кем мы строим киберспорт"
          description="Технологические, медиа- и бренд-партнёры ProloG."
        />
        <PartnersStrip items={partners} />
      </Section>
    </>
  );
}

function EmptyBlock({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="panel flex flex-col items-start gap-1 p-8">
      <div className="font-display text-lg font-semibold text-fg">{title}</div>
      <div className="text-sm text-fg-muted">{hint}</div>
    </div>
  );
}
