import Link from "next/link";
import { Shield } from "lucide-react";

export const metadata = { title: "403" };

export default function ForbiddenPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-bg">
      <div className="absolute inset-0 bg-radial-brand opacity-60" aria-hidden />
      <div className="absolute inset-0 grid-bg opacity-30" aria-hidden />
      <div className="relative grid min-h-screen place-items-center px-6">
        <div className="panel max-w-md p-8 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-brand-500/15 text-brand-300">
            <Shield className="h-5 w-5" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-fg">
            Доступ запрещён
          </h1>
          <p className="mt-2 text-sm text-fg-muted">
            У вашей учётной записи недостаточно прав для просмотра этой страницы.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-lg border border-bg-line bg-bg-elev px-4 py-2 text-sm hover:border-brand-500/50"
          >
            На главную
          </Link>
        </div>
      </div>
    </main>
  );
}
