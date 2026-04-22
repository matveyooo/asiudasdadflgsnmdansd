import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { Section } from "@/components/ui/section";
import { AvatarPlaceholder } from "@/components/ui/image-placeholder";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";

export const metadata: Metadata = { title: "Игроки" };
export const revalidate = 60;

export default async function PlayersPage() {
  const players = await prisma.player.findMany({
    orderBy: { rating: "desc" },
    take: 100,
    include: {
      memberships: {
        where: { leftAt: null },
        include: { team: true },
        take: 1,
      },
    },
  });

  return (
    <>
      <Section className="pb-6 pt-12">
        <div className="flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-[0.18em] text-brand-300">Реестр</span>
          <h1 className="font-display text-3xl font-semibold tracking-tight md:text-[40px]">
            Игроки ассоциации
          </h1>
          <p className="max-w-2xl text-sm text-fg-muted">
            Топ-100 игроков по рейтингу. Профиль со статистикой и историей матчей доступен по клику.
          </p>
        </div>
      </Section>

      <Section className="pt-0">
        {players.length === 0 ? (
          <div className="panel p-10 text-center text-sm text-fg-muted">
            Игроки пока не зарегистрированы.
          </div>
        ) : (
          <Table>
            <THead>
              <TR>
                <TH className="w-10">#</TH>
                <TH>Игрок</TH>
                <TH>Команда</TH>
                <TH>Город</TH>
                <TH className="text-right">K/D</TH>
                <TH className="text-right">Winrate</TH>
                <TH className="text-right">Rating</TH>
              </TR>
            </THead>
            <tbody>
              {players.map((p, i) => {
                const games = p.wins + p.losses;
                const wr = games > 0 ? Math.round((p.wins / games) * 100) : 0;
                const kd = p.deaths > 0 ? (p.kills / p.deaths).toFixed(2) : "—";
                const team = p.memberships[0]?.team;
                return (
                  <TR key={p.id}>
                    <TD className="w-10 font-mono text-fg-dim">
                      {String(i + 1).padStart(2, "0")}
                    </TD>
                    <TD>
                      <Link
                        href={`/players/${p.id}` as never}
                        className="flex items-center gap-3 hover:text-brand-200"
                      >
                        <AvatarPlaceholder size={32} />
                        <div>
                          <div className="text-sm font-medium">{p.nickname}</div>
                          <div className="text-xs text-fg-muted">{p.realName ?? "—"}</div>
                        </div>
                      </Link>
                    </TD>
                    <TD className="text-fg-muted">{team?.tag ?? "—"}</TD>
                    <TD className="text-fg-muted">{p.city ?? "—"}</TD>
                    <TD className="text-right font-mono">{kd}</TD>
                    <TD className="text-right font-mono">{wr}%</TD>
                    <TD className="text-right font-mono font-semibold">{p.rating}</TD>
                  </TR>
                );
              })}
            </tbody>
          </Table>
        )}
      </Section>
    </>
  );
}
