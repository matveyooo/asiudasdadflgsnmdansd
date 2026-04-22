import { TournamentForm } from "@/components/admin/tournament-form";

export default function AdminTournamentNewPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
          admin · tournaments · new
        </div>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">
          Создание турнира
        </h1>
      </div>
      <div className="panel p-6">
        <TournamentForm />
      </div>
    </div>
  );
}
