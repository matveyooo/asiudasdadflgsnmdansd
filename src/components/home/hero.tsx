import Link from "next/link";
import { ArrowRight, Play, Radio, ShieldCheck, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { formatDateRange, formatMoney, formatNumber } from "@/lib/utils";
import type { Tournament } from "@prisma/client";

type Props = {
  featured?: Tournament | null;
  stats: { players: number; teams: number; tournaments: number; prizePool: number };
};

export function Hero({ featured, stats }: Props) {
  return (
    <section className="relative overflow-hidden border-b border-bg-line">
      {/* ambient background layers */}
      <div className="absolute inset-0 bg-radial-brand" aria-hidden />
      <div className="absolute inset-0 grid-bg opacity-40 mask-fade-b" aria-hidden />
      <div
        className="pointer-events-none absolute -left-40 top-1/2 h-[600px] w-[600px] -translate-y-1/2 rounded-full bg-brand-500/10 blur-3xl"
        aria-hidden
      />

      <div className="container-pl relative pt-14 pb-20 md:pt-20 md:pb-28">
        {/* top eyebrow with live ticker */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <Badge tone="brand" dot>
            Live · ProloG Broadcast
          </Badge>
          <span className="font-mono text-fg-dim">
            TOMSK · СИБИРЬ · СЕЗОН 2026
          </span>
        </div>

        <div className="mt-8 grid grid-cols-12 gap-6">
          {/* headline */}
          <div className="col-span-12 lg:col-span-8">
            <h1 className="font-display text-[44px] font-bold leading-[1.02] tracking-tight text-fg md:text-[72px]">
              Киберспортивная <br />
              ассоциация{" "}
              <span className="text-gradient-brand">ProloG</span>
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-fg-muted md:text-base">
              Турниры, рейтинги, кастомные матчи и система развития игроков и
              команд Сибири. Старт — CS2. Архитектура готова к следующим
              дисциплинам.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/register">
                <Button size="lg">
                  Подать заявку игроком
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/tournaments">
                <Button size="lg" variant="outline">
                  <Trophy className="h-4 w-4" />
                  Турниры сезона
                </Button>
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 px-2 text-sm text-fg-muted hover:text-fg"
              >
                <Play className="h-3.5 w-3.5" />
                Об ассоциации
              </Link>
            </div>

            {/* stats strip */}
            <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl2 border border-bg-line bg-bg-line sm:grid-cols-4">
              <Stat label="Игроков" value={formatNumber(stats.players)} />
              <Stat label="Команд" value={formatNumber(stats.teams)} />
              <Stat label="Турниров" value={formatNumber(stats.tournaments)} />
              <Stat
                label="Призовой фонд"
                value={formatMoney(stats.prizePool)}
                mono
              />
            </div>
          </div>

          {/* featured card */}
          <aside className="col-span-12 lg:col-span-4">
            <div className="relative overflow-hidden rounded-xl2 border border-bg-line bg-bg-card shadow-panel">
              <div className="absolute right-3 top-3 z-10 flex gap-1.5">
                <Badge tone="brand" dot>
                  Главное событие
                </Badge>
              </div>
              <ImagePlaceholder aspect="5/4" rounded="rounded-none" className="border-0 border-b border-bg-line" />
              <div className="p-5">
                <div className="flex items-center gap-2">
                  <span className="chip">{featured?.game ?? "CS2"}</span>
                  <span className="chip">Single Elimination</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-fg">
                  {featured?.name ?? "ProloG Pro League Season 1"}
                </h3>
                <p className="mt-1 text-xs text-fg-muted">
                  {featured
                    ? formatDateRange(featured.startsAt, featured.endsAt)
                    : "Скоро · сезон 2026"}
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
                  <div className="panel-soft px-3 py-2.5">
                    <dt className="text-fg-dim">Призовой фонд</dt>
                    <dd className="mt-0.5 font-display text-sm font-semibold text-fg">
                      {featured?.prizePool
                        ? formatMoney(featured.prizePool, featured.currency)
                        : "500 000 ₽"}
                    </dd>
                  </div>
                  <div className="panel-soft px-3 py-2.5">
                    <dt className="text-fg-dim">Команд</dt>
                    <dd className="mt-0.5 font-display text-sm font-semibold text-fg">
                      {featured?.maxTeams ?? 16}
                    </dd>
                  </div>
                </dl>

                <Link
                  href={featured ? (`/tournaments/${featured.slug}` as never) : ("/tournaments" as never)}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-bg-line bg-bg-elev/60 py-2.5 text-sm text-fg transition-colors hover:border-brand-500/50 hover:text-white"
                >
                  К турниру
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-bg-line bg-bg-soft px-4 py-3">
              <div className="grid h-9 w-9 place-items-center rounded-md bg-brand-500/15 text-brand-300">
                <Radio className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs text-fg-muted">В эфире сейчас</div>
                <div className="truncate text-sm text-fg">
                  TSK vs SIB · de_mirage · 12:7
                </div>
              </div>
              <ShieldCheck className="h-4 w-4 text-brand-300" />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="bg-bg-card px-4 py-5">
      <div className="text-[11px] uppercase tracking-wider text-fg-dim">{label}</div>
      <div
        className={`mt-1 font-display text-2xl font-semibold tracking-tight text-fg ${
          mono ? "font-mono text-xl" : ""
        }`}
      >
        {value}
      </div>
    </div>
  );
}
