import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const [users, players, teams, tournaments, ongoing, newsCount, sessions] =
    await Promise.all([
      prisma.user.count(),
      prisma.player.count(),
      prisma.team.count(),
      prisma.tournament.count(),
      prisma.tournament.count({ where: { status: "ONGOING" } }),
      prisma.news.count(),
      prisma.session.count({
        where: { revokedAt: null, expiresAt: { gt: new Date() } },
      }),
    ]);

  return (
    <div className="space-y-8">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
          admin · dashboard
        </div>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
          Панель управления
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        <Metric label="Пользователи" value={users} />
        <Metric label="Игроки" value={players} />
        <Metric label="Команды" value={teams} />
        <Metric label="Турниры" value={tournaments} />
        <Metric label="Идут сейчас" value={ongoing} />
        <Metric label="Новости" value={newsCount} />
        <Metric label="Активные сессии" value={sessions} />
      </div>

      <div className="panel p-6">
        <h2 className="font-display text-lg font-semibold">Быстрый старт</h2>
        <ul className="mt-4 space-y-2 text-sm text-fg-muted">
          <li>• Создайте новый турнир в разделе «Турниры» и откройте регистрацию.</li>
          <li>• Подтвердите заявки команд и сгенерируйте сетку.</li>
          <li>• Опубликуйте анонс в разделе «Новости».</li>
          <li>• Следите за аудитом действий в журнале.</li>
        </ul>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="panel p-5">
      <div className="text-[10px] uppercase tracking-wider text-fg-dim">{label}</div>
      <div className="mt-1 font-display text-2xl font-semibold text-fg">{value}</div>
    </div>
  );
}
