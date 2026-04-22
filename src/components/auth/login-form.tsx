"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Field } from "@/components/ui/input";

export function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") ?? "/cabinet";
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    const payload = {
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
    };

    start(async () => {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: "Ошибка входа" }));
        setError(body.error ?? "Ошибка входа");
        return;
      }
      router.replace(next as never);
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field label="Email">
        <Input
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@prolog.gg"
        />
      </Field>
      <Field label="Пароль">
        <Input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={10}
          placeholder="••••••••••"
        />
      </Field>
      {error ? (
        <div className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-brand-200">
          {error}
        </div>
      ) : null}
      <Button type="submit" size="lg" className="w-full" loading={pending}>
        Войти
      </Button>
    </form>
  );
}
