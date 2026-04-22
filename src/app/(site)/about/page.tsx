import type { Metadata } from "next";
import { Section } from "@/components/ui/section";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";

export const metadata: Metadata = { title: "Об ассоциации" };

const pillars = [
  {
    title: "Прозрачный рейтинг",
    text: "ELO-система, открытые матчи и единый регламент для всех команд сезона.",
  },
  {
    title: "Развитие игроков",
    text: "Поддержка молодых игроков: bootcamp'ы, менторство, путь в про-сцену.",
  },
  {
    title: "Антиcheat и модерация",
    text: "Античит-модуль, ручная модерация подозрительных матчей, апелляции.",
  },
  {
    title: "Турнирная инфраструктура",
    text: "Собственные сервера, трансляции, продюсерская команда, техническая поддержка.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Section className="pt-14">
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 lg:col-span-7">
            <span className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
              Tomsk · Сибирь
            </span>
            <h1 className="mt-2 font-display text-[44px] font-bold leading-tight tracking-tight text-fg md:text-[60px]">
              Ассоциация{" "}
              <span className="text-gradient-brand">ProloG</span>
            </h1>
            <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-fg-muted md:text-base">
              ProloG — это объединение киберспортивных команд, игроков и
              организаторов Сибири. Мы строим централизованную
              инфраструктуру для соревнований по CS2 и готовим архитектуру под
              следующие дисциплины: турнирную сетку, рейтинг, контракты,
              трансляции, медиа.
            </p>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-fg-muted md:text-base">
              Мы работаем напрямую с клубами, университетами и партнёрами:
              организуем LAN-финалы, online-лиги, делаем путь для игроков «от
              открытого набора до про-сцены».
            </p>
          </div>
          <div className="col-span-12 lg:col-span-5">
            <ImagePlaceholder aspect="4/3" label="about cover" />
          </div>
        </div>
      </Section>

      <Section className="pt-0">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {pillars.map((p) => (
            <div key={p.title} className="panel p-6">
              <h3 className="font-display text-lg font-semibold text-fg">{p.title}</h3>
              <p className="mt-2 text-sm text-fg-muted">{p.text}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
