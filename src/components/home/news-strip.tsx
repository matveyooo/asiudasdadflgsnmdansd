import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { formatDate } from "@/lib/utils";
import type { News } from "@prisma/client";

export function NewsStrip({ items }: { items: News[] }) {
  if (items.length === 0) return null;
  const [hero, ...rest] = items;

  return (
    <div className="grid grid-cols-12 gap-5">
      {hero ? (
        <Link
          href={`/news/${hero.slug}` as never}
          className="group col-span-12 overflow-hidden rounded-xl2 border border-bg-line bg-bg-card transition-all duration-300 hover:border-brand-500/40 hover:shadow-glow-sm lg:col-span-7"
        >
          <ImagePlaceholder aspect="16/9" rounded="rounded-none" className="border-0 border-b border-bg-line" />
          <div className="p-6">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-fg-dim">
              <span>Главное</span>
              <span className="h-1 w-1 rounded-full bg-fg-dim" />
              <span>
                {hero.publishedAt ? formatDate(hero.publishedAt) : formatDate(hero.createdAt)}
              </span>
            </div>
            <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-fg transition-colors group-hover:text-brand-200">
              {hero.title}
            </h3>
            <p className="mt-2 text-sm text-fg-muted">{hero.excerpt}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm text-brand-300">
              Читать <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      ) : null}

      <ul className="col-span-12 space-y-3 lg:col-span-5">
        {rest.map((n) => (
          <li key={n.id}>
            <Link
              href={`/news/${n.slug}` as never}
              className="group flex gap-4 rounded-xl border border-bg-line bg-bg-card p-3 transition-colors hover:border-brand-500/40"
            >
              <ImagePlaceholder aspect="4/3" className="w-32 shrink-0" rounded="rounded-lg" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] uppercase tracking-wider text-fg-dim">
                  {n.publishedAt ? formatDate(n.publishedAt) : formatDate(n.createdAt)}
                </div>
                <div className="mt-1 line-clamp-2 text-sm font-medium text-fg group-hover:text-brand-200">
                  {n.title}
                </div>
                <div className="mt-1 line-clamp-2 text-xs text-fg-muted">
                  {n.excerpt}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
