import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function JoinCTA() {
  return (
    <div className="relative overflow-hidden rounded-xl2 border border-bg-line bg-bg-card">
      <div className="absolute inset-0 bg-radial-brand opacity-70" aria-hidden />
      <div className="absolute inset-0 grid-bg opacity-40" aria-hidden />
      <div className="relative grid grid-cols-12 gap-6 p-8 md:p-12">
        <div className="col-span-12 md:col-span-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-brand-200">
            <Sparkles className="h-3 w-3" />
            Открытый набор · Сезон 2026
          </div>
          <h3 className="mt-5 font-display text-3xl font-semibold tracking-tight text-fg md:text-4xl">
            Стань частью крупнейшей <br className="hidden md:inline" />
            киберспортивной сцены Сибири
          </h3>
          <p className="mt-4 max-w-xl text-sm text-fg-muted md:text-base">
            Регистрируй команду или подавай заявку как игрок. Участвуй в
            официальных турнирах ProloG, развивай рейтинг, получай контракты
            и поддержку ассоциации.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/register">
              <Button size="lg">
                Зарегистрироваться
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/rules">
              <Button size="lg" variant="outline">
                Регламент
              </Button>
            </Link>
          </div>
        </div>

        <ul className="col-span-12 space-y-2 md:col-span-4">
          {[
            "Прозрачный рейтинг",
            "Античит и модерация",
            "Призовые и контракты",
            "Развитие молодых игроков",
          ].map((line) => (
            <li
              key={line}
              className="flex items-center gap-2.5 rounded-lg border border-bg-line bg-bg-elev/70 px-3 py-2.5 text-sm text-fg-muted"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
              {line}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
