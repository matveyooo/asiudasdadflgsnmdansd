"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users2,
  Swords,
  Settings,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/cabinet", label: "Обзор", icon: LayoutDashboard },
  { href: "/cabinet/team", label: "Моя команда", icon: Users2 },
  { href: "/cabinet/matches", label: "Матчи", icon: Swords },
  { href: "/cabinet/settings", label: "Настройки", icon: Settings },
] as const;

export function CabinetNav({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {items.map((i) => {
        const Icon = i.icon;
        const active = path === i.href;
        return (
          <Link
            key={i.href}
            href={i.href as never}
            className={cn(
              "flex items-center gap-2 rounded-lg border border-transparent px-3 py-2 text-sm transition-colors",
              active
                ? "border-brand-500/30 bg-brand-500/10 text-white"
                : "text-fg-muted hover:bg-bg-elev hover:text-fg",
            )}
          >
            <Icon className="h-4 w-4" />
            {i.label}
          </Link>
        );
      })}
      {isAdmin ? (
        <Link
          href="/admin"
          className="mt-3 flex items-center gap-2 rounded-lg border border-brand-500/30 bg-brand-500/10 px-3 py-2 text-sm text-brand-200"
        >
          <ShieldAlert className="h-4 w-4" />
          Админ-панель
        </Link>
      ) : null}
    </nav>
  );
}
