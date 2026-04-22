import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentSession } from "@/lib/session";
import { Field, Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ProfileForm } from "@/components/cabinet/profile-form";

export const dynamic = "force-dynamic";

export default async function CabinetSettingsPage() {
  const session = await getCurrentSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { player: true, sessions: { orderBy: { createdAt: "desc" }, take: 5 } },
  });
  if (!user) redirect("/login");

  return (
    <div className="space-y-10">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
          Настройки
        </div>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight">
          Профиль
        </h1>
      </div>

      <section className="panel p-6">
        <ProfileForm
          displayName={user.displayName}
          nickname={user.player?.nickname ?? ""}
          city={user.player?.city ?? ""}
          bio={user.player?.bio ?? ""}
        />
      </section>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold">Учётная запись</h2>
        <div className="panel grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
          <Field label="Email">
            <Input defaultValue={user.email} disabled />
          </Field>
          <Field label="Роль">
            <div className="flex h-10 items-center">
              <Badge tone="brand">{user.role}</Badge>
            </div>
          </Field>
        </div>
      </section>

      <section>
        <h2 className="mb-4 font-display text-lg font-semibold">Активные сессии</h2>
        <div className="panel p-2">
          <ul className="divide-y divide-bg-line">
            {user.sessions.map((s) => (
              <li key={s.id} className="flex items-center justify-between px-3 py-2.5 text-sm">
                <div className="min-w-0 flex-1 truncate text-fg">
                  {s.userAgent ?? "Unknown agent"}
                </div>
                <div className="ml-4 text-right text-xs text-fg-muted">
                  {s.ip ?? "—"}
                  <div className="text-fg-dim">
                    {s.revokedAt ? "отозвана" : "активна"} ·{" "}
                    {new Date(s.createdAt).toLocaleString("ru-RU")}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
