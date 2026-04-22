import { NewsForm } from "@/components/admin/news-form";

export default function AdminNewsNewPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
          admin · news · new
        </div>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">
          Новая публикация
        </h1>
      </div>
      <div className="panel p-6">
        <NewsForm />
      </div>
    </div>
  );
}
