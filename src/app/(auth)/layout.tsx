import Link from "next/link";
import { Logo } from "@/components/layout/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-bg">
      <div className="absolute inset-0 bg-radial-brand opacity-70" aria-hidden />
      <div className="absolute inset-0 grid-bg opacity-30 mask-fade-b" aria-hidden />

      <header className="relative z-10 border-b border-bg-line/60">
        <div className="container-pl flex h-16 items-center justify-between">
          <Logo />
          <Link
            href="/"
            className="text-sm text-fg-muted transition-colors hover:text-fg"
          >
            На сайт
          </Link>
        </div>
      </header>

      <main className="relative z-10 grid place-items-center px-6 py-14">
        {children}
      </main>
    </div>
  );
}
