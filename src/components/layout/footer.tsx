import Link from "next/link";
import { Logo } from "./logo";

const columns = [
  {
    title: "Платформа",
    links: [
      { href: "/tournaments", label: "Турниры" },
      { href: "/teams", label: "Команды" },
      { href: "/players", label: "Игроки" },
      { href: "/news", label: "Новости" },
    ],
  },
  {
    title: "Ассоциация",
    links: [
      { href: "/about", label: "О ProloG" },
      { href: "/rules", label: "Регламент" },
      { href: "/partners", label: "Партнёры" },
      { href: "/contacts", label: "Контакты" },
    ],
  },
  {
    title: "Игрокам",
    links: [
      { href: "/register", label: "Регистрация" },
      { href: "/cabinet", label: "Личный кабинет" },
      { href: "/cabinet/team", label: "Кабинет команды" },
      { href: "/faq", label: "FAQ" },
    ],
  },
  {
    title: "Правовое",
    links: [
      { href: "/privacy", label: "Политика конфиденциальности" },
      { href: "/terms", label: "Пользовательское соглашение" },
      { href: "/anticheat", label: "Правила античита" },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="mt-24 border-t border-bg-line bg-bg-soft">
      <div className="container-pl py-14">
        <div className="grid gap-10 md:grid-cols-[1.2fr_repeat(4,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-fg-muted">
              Киберспортивная ассоциация ProloG. Томск, Россия. Турниры, рейтинг,
              развитие игроков и команд по CS2 и другим дисциплинам.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <span className="chip">ОГРН —</span>
              <span className="chip">ИНН —</span>
            </div>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-fg-dim">
                {col.title}
              </div>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href as never} className="link text-sm">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-bg-line pt-6 text-xs text-fg-dim md:flex-row md:items-center">
          <span>© {new Date().getFullYear()} ProloG Association. Все права защищены.</span>
          <span className="font-mono uppercase tracking-[0.2em]">
            built in tomsk · 18+
          </span>
        </div>
      </div>
    </footer>
  );
}
