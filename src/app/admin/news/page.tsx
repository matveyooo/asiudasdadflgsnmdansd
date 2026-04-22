import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Table, THead, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminNewsPage() {
  const news = await prisma.news.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: { select: { displayName: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
            admin · news
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">
            Новости
          </h1>
        </div>
        <Link href="/admin/news/new">
          <Button>
            <Plus className="h-4 w-4" />
            Новая публикация
          </Button>
        </Link>
      </div>

      {news.length === 0 ? (
        <div className="panel p-6 text-sm text-fg-muted">Публикаций нет.</div>
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Заголовок</TH>
              <TH>Статус</TH>
              <TH>Автор</TH>
              <TH>Обновлено</TH>
            </TR>
          </THead>
          <tbody>
            {news.map((n) => (
              <TR key={n.id}>
                <TD>
                  <div className="font-medium text-fg">{n.title}</div>
                  <div className="text-xs text-fg-muted">{n.slug}</div>
                </TD>
                <TD>
                  <Badge
                    tone={
                      n.status === "PUBLISHED"
                        ? "success"
                        : n.status === "ARCHIVED"
                          ? "neutral"
                          : "info"
                    }
                  >
                    {n.status}
                  </Badge>
                </TD>
                <TD className="text-fg-muted">{n.author.displayName}</TD>
                <TD className="text-fg-muted">{formatDate(n.updatedAt)}</TD>
              </TR>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
