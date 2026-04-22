import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { Section } from "@/components/ui/section";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Новости" };
export const revalidate = 60;

export default async function NewsPage() {
  const news = await prisma.news.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    include: { author: { select: { displayName: true } } },
  });

  return (
    <>
      <Section className="pb-6 pt-12">
        <div className="flex flex-col gap-2">
          <span className="text-[11px] uppercase tracking-[0.18em] text-brand-300">Лента</span>
          <h1 className="font-display text-3xl font-semibold tracking-tight md:text-[40px]">
            Новости ассоциации
          </h1>
          <p className="max-w-2xl text-sm text-fg-muted">
            Анонсы, разборы матчей, интервью, обновления регламента и новости партнёров ProloG.
          </p>
        </div>
      </Section>

      <Section className="pt-0">
        {news.length === 0 ? (
          <div className="panel p-10 text-center text-sm text-fg-muted">
            Пока нет опубликованных материалов.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {news.map((n) => (
              <Link
                key={n.id}
                href={`/news/${n.slug}` as never}
                className="group overflow-hidden rounded-xl2 border border-bg-line bg-bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-500/40 hover:shadow-glow-sm"
              >
                <ImagePlaceholder aspect="16/9" rounded="rounded-none" className="border-0 border-b border-bg-line" />
                <div className="p-5">
                  <div className="text-[11px] uppercase tracking-wider text-fg-dim">
                    {n.publishedAt ? formatDate(n.publishedAt) : formatDate(n.createdAt)} ·{" "}
                    {n.author.displayName}
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold tracking-tight text-fg group-hover:text-brand-200">
                    {n.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-fg-muted">{n.excerpt}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
