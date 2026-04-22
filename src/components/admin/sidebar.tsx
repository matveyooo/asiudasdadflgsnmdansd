"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Gauge,
  Trophy,
  Users2,
  Newspaper,
  ShieldAlert,
  ListTree,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Обзор", icon: Gauge, exact: true },
  { href: "/admin/tournaments", label: "Турниры", icon: Trophy },
  { href: "/admin/teams", label: "Команды", icon: Users2 },
  { href: "/admin/news", label: "Новости", icon: Newspaper },
  { href: "/admin/users", label: "Пользователи", icon: ShieldAlert },
  { href: "/admin/audit", label: "Журнал", icon: ListTree },
] as const;

export function AdminSidebar() {
  const path = usePathname();

  return (
    <aside className="sticky top-16 self-start">
      <nav className="panel p-2">
        <ul className="space-y-1">
          {items.map((i) => {
            const Icon = i.icon;
            const active = i.exact ? path === i.href : path.startsWith(i.href);
            return (
              <li key={i.href}>
                <Link
                  href={i.href as never}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-brand-500/10 text-white shadow-[inset_0_0_0_1px_rgba(224,26,36,0.3)]"
                      : "text-fg-muted hover:bg-bg-elev hover:text-fg",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {i.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="panel-soft mt-4 p-4 text-xs text-fg-muted">
        <div className="text-[11px] uppercase tracking-wider text-fg-dim">
          Админ
        </div>
        <div className="mt-1 text-fg">Панель управления ProloG</div>
      </div>
    </aside>
  );
}
