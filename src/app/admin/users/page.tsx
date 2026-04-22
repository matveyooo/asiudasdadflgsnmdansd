import { prisma } from "@/lib/db";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { RoleSelect } from "@/components/admin/role-select";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { player: { select: { nickname: true } } },
    take: 200,
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
          admin · users
        </div>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">
          Пользователи
        </h1>
      </div>

      <Table>
        <THead>
          <TR>
            <TH>Пользователь</TH>
            <TH>Email</TH>
            <TH>Никнейм</TH>
            <TH>Роль</TH>
            <TH>Регистрация</TH>
          </TR>
        </THead>
        <tbody>
          {users.map((u) => (
            <TR key={u.id}>
              <TD>
                <div className="text-sm text-fg">{u.displayName}</div>
                <div className="font-mono text-[11px] text-fg-dim">{u.id}</div>
              </TD>
              <TD className="text-fg-muted">{u.email}</TD>
              <TD className="text-fg-muted">{u.player?.nickname ?? "—"}</TD>
              <TD>
                <RoleSelect userId={u.id} role={u.role} />
              </TD>
              <TD className="text-fg-muted">
                {formatDate(u.createdAt)}
                {u.lastLoginAt ? (
                  <div className="text-xs text-fg-dim">
                    в сети: {formatDate(u.lastLoginAt)}
                  </div>
                ) : null}
              </TD>
            </TR>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

