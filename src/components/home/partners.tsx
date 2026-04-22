import { LogoPlaceholder } from "@/components/ui/image-placeholder";
import type { Partner } from "@prisma/client";

export function PartnersStrip({ items }: { items: Partner[] }) {
  const list = items.length > 0 ? items : Array.from({ length: 6 }).map((_, i) => ({
    id: `skeleton-${i}`,
    name: "Partner",
    url: null,
    logoUrl: null,
    tier: 1,
    createdAt: new Date(),
  }));

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl2 border border-bg-line bg-bg-line sm:grid-cols-3 lg:grid-cols-6">
      {list.map((p) => (
        <div
          key={p.id}
          className="flex h-24 items-center justify-center gap-3 bg-bg-card px-4 transition-colors hover:bg-bg-elev/80"
        >
          <LogoPlaceholder size={32} />
          <span className="text-sm text-fg-muted">{p.name}</span>
        </div>
      ))}
    </div>
  );
}
