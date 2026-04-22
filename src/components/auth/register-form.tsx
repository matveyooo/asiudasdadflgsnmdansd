"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Field } from "@/components/ui/input";

type FieldErrors = Record<string, string[] | undefined>;

export function RegisterForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [topError, setTopError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    setTopError(null);
    const data = new FormData(e.currentTarget);
    const payload = {
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
      confirmPassword: String(data.get("confirmPassword") ?? ""),
      displayName: String(data.get("displayName") ?? ""),
      nickname: String(data.get("nickname") ?? ""),
    };
    start(async () => {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        if (res.status === 422 && body.details?.fieldErrors) {
          setErrors(body.details.fieldErrors);
        } else {
          setTopError(body.error ?? "Ошибка регистрации");
        }
        return;
      }
      router.replace("/cabinet");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Никнейм" error={errors.nickname?.[0]}>
          <Input name="nickname" required minLength={2} maxLength={24} autoComplete="username" placeholder="s1mple" />
        </Field>
        <Field label="Имя" error={errors.displayName?.[0]}>
          <Input name="displayName" required minLength={2} maxLength={48} autoComplete="name" placeholder="Александр" />
        </Field>
      </div>
      <Field label="Email" error={errors.email?.[0]}>
        <Input name="email" type="email" required autoComplete="email" placeholder="you@prolog.gg" />
      </Field>
      <Field
        label="Пароль"
        hint="Минимум 10 символов, буквы верхнего и нижнего регистра, цифра"
        error={errors.password?.[0]}
      >
        <Input name="password" type="password" required minLength={10} autoComplete="new-password" />
      </Field>
      <Field label="Повторите пароль" error={errors.confirmPassword?.[0]}>
        <Input name="confirmPassword" type="password" required minLength={10} autoComplete="new-password" />
      </Field>
      {topError ? (
        <div className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-brand-200">
          {topError}
        </div>
      ) : null}
      <Button type="submit" size="lg" className="w-full" loading={pending}>
        Создать аккаунт
      </Button>
      <p className="text-center text-[11px] text-fg-dim">
        Регистрируясь, вы соглашаетесь с{" "}
        <a href="/terms" className="text-fg-muted hover:text-fg">
          пользовательским соглашением
        </a>{" "}
        и{" "}
        <a href="/privacy" className="text-fg-muted hover:text-fg">
          политикой конфиденциальности
        </a>
        .
      </p>
    </form>
  );
}
