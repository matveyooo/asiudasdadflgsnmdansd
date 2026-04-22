import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { Section } from "@/components/ui/section";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { formatDate } from "@/lib/utils";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const n = await prisma.news.findUnique({ where: { slug } });
  return {
    title: n?.title ?? "Новость",
    description: n?.excerpt,
  };
}

export default async function NewsItemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await prisma.news.findUnique({
    where: { slug },
    include: { author: { select: { displayName: true } } },
  });
  if (!article || article.status !== "PUBLISHED") notFound();

  return (
    <Section className="pt-12">
      <Link
        href="/news"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" />
        Ко всем новостям
      </Link>

      <article className="mx-auto max-w-3xl">
        <div className="mb-4 text-[11px] uppercase tracking-[0.18em] text-brand-300">
          {article.publishedAt ? formatDate(article.publishedAt) : formatDate(article.createdAt)} ·{" "}
          {article.author.displayName}
        </div>
        <h1 className="font-display text-[34px] font-bold leading-tight tracking-tight text-fg md:text-[44px]">
          {article.title}
        </h1>
        <p className="mt-4 text-lg text-fg-muted">{article.excerpt}</p>

        <div className="mt-8">
          <ImagePlaceholder aspect="16/9" label="cover" />
        </div>

        <div className="prose prose-invert mt-10 max-w-none text-[15px] leading-relaxed text-fg">
          {article.body
            .split(/\n{2,}/)
            .filter(Boolean)
            .map((p, i) => (
              <p key={i} className="mb-5 text-fg-muted">
                {p}
              </p>
            ))}
        </div>
      </article>
    </Section>
  );
}
