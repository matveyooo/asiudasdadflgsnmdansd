import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { Section } from "@/components/ui/section";
import { TeamRatingRow } from "@/components/teams/team-row";

export const metadata: Metadata = { title: "Команды" };
export const revalidate = 60;

export default async function TeamsPage() {
  const teams = await prisma.team.findMany({
    orderBy: { rating: "desc" },
    include: { _count: { select: { members: true } } },
  });

  return (
    <>
      <Section className="pb-6 pt-12">
        <div className="flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-[0.18em] text-brand-300">Рейтинг</span>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-fg md:text-[40px]">
            Команды ассоциации
          </h1>
          <p className="max-w-2xl text-sm text-fg-muted">
            Полный рейтинг ELO по всем дисциплинам. Регистрация команды — в личном кабинете менеджера.
          </p>
        </div>
      </Section>

      <Section className="pt-0">
        {teams.length === 0 ? (
          <div className="panel p-10 text-center text-sm text-fg-muted">
            Команды пока не добавлены.
          </div>
        ) : (
          <div className="panel p-2 md:p-3">
            <ol className="space-y-1">
              {teams.map((team, i) => (
                <li key={team.id}>
                  <TeamRatingRow rank={i + 1} team={team} />
                </li>
              ))}
            </ol>
          </div>
        )}
      </Section>
    </>
  );
}
