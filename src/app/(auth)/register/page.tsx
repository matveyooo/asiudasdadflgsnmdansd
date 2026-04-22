import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Регистрация" };

export default function RegisterPage() {
  return (
    <div className="w-full max-w-md">
      <div className="mb-6">
        <div className="text-[11px] uppercase tracking-[0.18em] text-brand-300">
          prolog · account
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
          Регистрация игрока
        </h1>
        <p className="mt-2 text-sm text-fg-muted">
          Уже есть аккаунт?{" "}
          <Link href="/login" className="text-brand-300 hover:text-brand-200">
            Войти
          </Link>
        </p>
      </div>
      <div className="panel p-6">
        <RegisterForm />
      </div>
    </div>
  );
}
