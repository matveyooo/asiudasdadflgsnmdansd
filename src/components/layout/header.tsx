import Link from "next/link";
import { Bell, LogIn, UserRound, Trophy } from "lucide-react";
import { Logo } from "./logo";
import { Button } from "@/components/ui/button";
import { getCurrentSession } from "@/lib/session";
import { prisma } from "@/lib/db";

const nav = [
  { href: "/tournaments", label: "Турниры" },
  { href: "/teams", label: "Команды" },
  { href: "/players", label: "Игроки" },
  { href: "/news", label: "Новости" },
  { href: "/about", label: "Об ассоциации" },
] as const;

export async function Header() {
  const session = await getCurrentSession();
  const me =
    session
      ? await prisma.user.findUnique({
          where: { id: session.userId },
          select: { displayName: true, role: true, player: { select: { nickname: true } } },
        })
      : null;

  return (
    <header className="sticky top-0 z-50 border-b border-bg-line/70 bg-bg/80 backdrop-blur-md">
      <div className="container-pl flex h-16 items-center gap-6">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href as never}
              className="rounded-md px-3 py-1.5 text-sm text-fg-muted transition-colors hover:bg-bg-elev hover:text-fg"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/tournaments"
            className="hidden items-center gap-2 rounded-lg border border-bg-line bg-bg-elev/60 px-3 py-1.5 text-xs text-fg-muted transition-colors hover:border-brand-500/40 hover:text-fg md:inline-flex"
          >
            <Trophy className="h-3.5 w-3.5 text-brand-400" />
            CS2 · Pro League Season 1
            <span className="chip ml-1">LIVE</span>
          </Link>

          {me ? (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" aria-label="Уведомления">
                <Bell className="h-4 w-4" />
              </Button>
              <Link
                href="/cabinet"
                className="flex items-center gap-2 rounded-lg border border-bg-line bg-bg-elev px-2.5 py-1.5 text-sm transition-colors hover:border-brand-500/40"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-grad text-[11px] font-bold text-white">
                  {(me.player?.nickname ?? me.displayName).slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden text-sm text-fg md:inline">
                  {me.player?.nickname ?? me.displayName}
                </span>
              </Link>
            </div>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  <LogIn className="h-4 w-4" />
                  Войти
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">
                  <UserRound className="h-4 w-4" />
                  Регистрация
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* mobile nav row */}
      <div className="container-pl flex items-center gap-1 overflow-x-auto border-t border-bg-line/60 py-2 md:hidden no-scrollbar">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href as never}
            className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs text-fg-muted hover:text-fg"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
