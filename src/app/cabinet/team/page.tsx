import Link from "next/link";
import { Plus } from "lucide-react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentSession } from "@/lib/session";
import { LogoPlaceholder } from "@/components/ui/image-placeholder";
import { Badge } from "@/components/ui/badge";
import { TeamForm } from "@/components/cabinet/team-form";

export const dynamic = "force-dynamic";

export default async function CabinetTeamPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login?next=%2Fcabinet%2Fteam");

  const teams = await prisma.team.findMany({
    where: { managerId: session.userId },
    include: {
      _count: { select: { members: true, participations: true } },
      members: {
        where: { leftAt: null },
        include: { player: true },
        take: 6,
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-10">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
          Менеджер
        </div>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
          Кабинет команды
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-fg-muted">
          Управляйте составом, подавайте заявки на турниры, отслеживайте
          статистику и рейтинг.
        </p>
      </div>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold">Мои команды</h2>
        {teams.length === 0 ? (
          <div className="panel p-6 text-sm text-fg-muted">
            Вы ещё не создали ни одной команды.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {teams.map((t) => (
              <div key={t.id} className="panel p-5">
                <div className="flex items-center gap-3">
                  <LogoPlaceholder size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-display font-semibold text-fg">
                        {t.name}
                      </span>
                      <Badge tone="brand">{t.tag}</Badge>
                    </div>
                    <div className="text-xs text-fg-muted">
                      {t._count.members} игроков · {t._count.participations} турниров
                    </div>
                  </div>
                  <Link
                    href={`/teams/${t.slug}` as never}
                    className="text-xs text-fg-muted hover:text-fg"
                  >
                    Открыть →
                  </Link>
                </div>

                <ul className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  {t.members.map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center gap-2 rounded-md border border-bg-line bg-bg-elev/40 px-2 py-1.5 text-fg-muted"
                    >
                      <span className="truncate">{m.player.nickname}</span>
                      <span className="ml-auto text-fg-dim">{m.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-md bg-brand-500/15 text-brand-300">
            <Plus className="h-4 w-4" />
          </div>
          <h2 className="font-display text-lg font-semibold">Создать новую команду</h2>
        </div>
        <div className="panel p-6">
          <TeamForm />
        </div>
      </section>
    </div>
  );
}
