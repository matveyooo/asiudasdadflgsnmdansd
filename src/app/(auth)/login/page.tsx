import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Вход" };

export default function LoginPage() {
  return (
    <div className="w-full max-w-md">
      <div className="mb-6">
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
          prolog · account
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
          Вход в ассоциацию
        </h1>
        <p className="mt-2 text-sm text-fg-muted">
          Нет аккаунта?{" "}
          <Link href="/register" className="text-brand-300 hover:text-brand-200">
            Зарегистрироваться
          </Link>
        </p>
      </div>
      <div className="panel p-6">
        <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-bg-elev/50" />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
