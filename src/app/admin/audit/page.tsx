import { prisma } from "@/lib/db";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { user: { select: { displayName: true, email: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
          admin · audit
        </div>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">
          Журнал действий
        </h1>
      </div>

      <Table>
        <THead>
          <TR>
            <TH>Когда</TH>
            <TH>Кто</TH>
            <TH>Действие</TH>
            <TH>Сущность</TH>
            <TH>IP</TH>
          </TR>
        </THead>
        <tbody>
          {rows.map((r) => (
            <TR key={r.id}>
              <TD className="font-mono text-xs text-fg-muted">
                {new Date(r.createdAt).toLocaleString("ru-RU")}
              </TD>
              <TD>
                <div className="text-sm">
                  {r.user?.displayName ?? "—"}
                </div>
                <div className="text-xs text-fg-muted">
                  {r.user?.email ?? ""}
                </div>
              </TD>
              <TD className="font-mono text-xs">{r.action}</TD>
              <TD className="font-mono text-xs text-fg-muted">
                {r.entity}
                {r.entityId ? `:${r.entityId.slice(0, 8)}` : ""}
              </TD>
              <TD className="text-fg-muted">{r.ip ?? "—"}</TD>
            </TR>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
