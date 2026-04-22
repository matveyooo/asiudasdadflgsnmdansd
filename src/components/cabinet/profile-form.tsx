"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Field, Textarea } from "@/components/ui/input";

export function ProfileForm({
  displayName,
  nickname,
  city,
  bio,
}: {
  displayName: string;
  nickname: string;
  city: string;
  bio: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("idle");
    setMessage(null);
    const data = new FormData(e.currentTarget);
    const payload = {
      displayName: String(data.get("displayName") ?? "").trim(),
      nickname: String(data.get("nickname") ?? "").trim(),
      city: String(data.get("city") ?? "").trim() || null,
      bio: String(data.get("bio") ?? "").trim() || null,
    };
    start(async () => {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setStatus("error");
        setMessage(body.error ?? "Не удалось сохранить");
        return;
      }
      setStatus("success");
      setMessage("Профиль обновлён");
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Field label="Отображаемое имя">
          <Input
            name="displayName"
            defaultValue={displayName}
            minLength={2}
            maxLength={48}
            required
          />
        </Field>
        <Field label="Никнейм">
          <Input
            name="nickname"
            defaultValue={nickname}
            minLength={2}
            maxLength={24}
            pattern="[A-Za-z0-9_.\-]+"
            required
          />
        </Field>
      </div>
      <Field label="Город">
        <Input name="city" defaultValue={city} maxLength={80} placeholder="Томск" />
      </Field>
      <Field label="Биография">
        <Textarea name="bio" defaultValue={bio} maxLength={1000} placeholder="О себе" />
      </Field>

      {message ? (
        <div
          className={
            status === "success"
              ? "rounded-lg border border-success/40 bg-success/10 px-3 py-2 text-xs text-success"
              : "rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-brand-200"
          }
        >
          {message}
        </div>
      ) : null}

      <Button type="submit" loading={pending}>
        Сохранить
      </Button>
    </form>
  );
}
