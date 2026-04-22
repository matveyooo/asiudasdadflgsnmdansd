"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Field, Select, Textarea } from "@/components/ui/input";
import { slugify } from "@/lib/utils";

export function TeamForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    const payload = {
      name: String(data.get("name") ?? "").trim(),
      tag: String(data.get("tag") ?? "").trim().toUpperCase(),
      slug: (String(data.get("slug") ?? "").trim() || slugify(name)),
      game: String(data.get("game") ?? "CS2"),
      city: String(data.get("city") ?? "") || null,
      description: String(data.get("description") ?? "") || null,
    };

    start(async () => {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "Не удалось создать команду");
        return;
      }
      const { team } = await res.json();
      router.replace(`/teams/${team.slug}` as never);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto]">
        <Field label="Название команды">
          <Input
            name="name"
            required
            minLength={2}
            maxLength={64}
            value={name}
            onChange={(e) => {
              setName(e.currentTarget.value);
              setSlug(slugify(e.currentTarget.value));
            }}
            placeholder="Tomsk Collective"
          />
        </Field>
        <Field label="Тег">
          <Input
            name="tag"
            required
            minLength={2}
            maxLength={8}
            pattern="[A-Za-z0-9]+"
            placeholder="TSK"
            className="uppercase"
          />
        </Field>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Field label="Slug" hint="Латиница, дефисы. Используется в URL.">
          <Input
            name="slug"
            required
            pattern="[a-z0-9-]+"
            minLength={2}
            maxLength={64}
            value={slug}
            onChange={(e) => setSlug(e.currentTarget.value)}
          />
        </Field>
        <Field label="Дисциплина">
          <Select name="game" defaultValue="CS2">
            <option value="CS2">CS2</option>
            <option value="DOTA2">Dota 2</option>
            <option value="VALORANT">Valorant</option>
            <option value="RUST">Rust</option>
          </Select>
        </Field>
      </div>
      <Field label="Город">
        <Input name="city" placeholder="Томск" maxLength={80} />
      </Field>
      <Field label="Описание">
        <Textarea name="description" placeholder="Коротко о команде" maxLength={2000} />
      </Field>
      {error ? (
        <div className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-brand-200">
          {error}
        </div>
      ) : null}
      <Button type="submit" size="lg" className="w-full" loading={pending}>
        Создать команду
      </Button>
    </form>
  );
}
