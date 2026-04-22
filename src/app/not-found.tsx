import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-bg">
      <div className="absolute inset-0 bg-radial-brand opacity-60" aria-hidden />
      <div className="absolute inset-0 grid-bg opacity-30" aria-hidden />
      <div className="relative grid min-h-screen place-items-center px-6">
        <div className="text-center">
          <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-brand-300">
            404 · not found
          </div>
          <h1 className="mt-4 font-display text-[80px] font-bold leading-none tracking-tighter md:text-[120px]">
            <span className="text-gradient-brand">404</span>
          </h1>
          <p className="mt-4 text-sm text-fg-muted">
            Страница не найдена или была перемещена.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-400"
          >
            На главную
          </Link>
        </div>
      </div>
    </main>
  );
}
