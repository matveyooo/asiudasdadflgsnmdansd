import { redirect } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { CabinetNav } from "@/components/cabinet/cabinet-nav";
import { LogoutButton } from "@/components/cabinet/logout-button";
import { getCurrentSession } from "@/lib/session";
import { prisma } from "@/lib/db";

export default async function CabinetLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();
  if (!session) redirect("/login?next=%2Fcabinet");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      displayName: true,
      role: true,
      email: true,
      player: { select: { nickname: true } },
    },
  });

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-40 border-b border-bg-line bg-bg/80 backdrop-blur-md">
        <div className="container-pl flex h-16 items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            <div className="hidden text-right md:block">
              <div className="text-sm text-fg">
                {user?.player?.nickname ?? user?.displayName}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-fg-dim">
                {user?.role}
              </div>
            </div>
            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="container-pl grid gap-8 py-10 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-6">
          <CabinetNav isAdmin={session.role === "ADMIN"} />
          <div className="panel-soft p-4 text-xs text-fg-muted">
            <div className="text-[11px] uppercase tracking-wider text-fg-dim">
              Сессия
            </div>
            <div className="mt-1 truncate text-fg">{user?.email}</div>
          </div>
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}
