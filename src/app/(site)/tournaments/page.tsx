import { Suspense } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { Section } from "@/components/ui/section";
import { TournamentCard } from "@/components/tournaments/tournament-card";
import { TournamentFilters } from "@/components/tournaments/filters";
import type { Game, TournamentStatus } from "@prisma/client";

export const metadata: Metadata = {
  title: "Турниры",
  description: "Актуальный календарь турниров ассоциации ProloG.",
};

const STATUS_MAP: Record<string, TournamentStatus[]> = {
  all: ["ANNOUNCED", "REGISTRATION", "ONGOING", "FINISHED"],
  ongoing: ["ONGOING"],
  registration: ["REGISTRATION"],
  announced: ["ANNOUNCED"],
  finished: ["FINISHED"],
};

type SearchParams = { status?: string; game?: string };

export default async function TournamentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { status = "all", game = "ALL" } = await searchParams;
  const statuses = STATUS_MAP[status] ?? STATUS_MAP.all!;

  const items = await prisma.tournament.findMany({
    where: {
      status: { in: statuses },
      ...(game !== "ALL" ? { game: game as Game } : {}),
    },
    orderBy: [{ status: "asc" }, { startsAt: "asc" }],
    include: { _count: { select: { participants: true } } },
  });

  return (
    <>
      <Section className="pb-8 pt-12">
        <div className="mb-8 flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
            Календарь
          </span>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-fg md:text-[40px]">
            Турниры ProloG
          </h1>
          <p className="max-w-2xl text-sm text-fg-muted">
            Все официальные и открытые турниры ассоциации. Фильтруйте по статусу
            и дисциплине, следите за регистрацией и призовыми.
          </p>
        </div>
        <Suspense
          fallback={<div className="h-9 animate-pulse rounded-lg bg-bg-elev/50" />}
        >
          <TournamentFilters />
        </Suspense>
      </Section>

      <Section className="pt-4">
        {items.length === 0 ? (
          <div className="panel p-10 text-center text-sm text-fg-muted">
            По заданным фильтрам турниров не найдено.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((t) => (
              <TournamentCard key={t.id} item={t} />
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
