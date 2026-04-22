"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { slugify } from "@/lib/utils";

export function NewsForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    const payload = {
      title: title.trim(),
      slug: slug || slugify(title),
      excerpt: String(data.get("excerpt") ?? "").trim(),
      body: String(data.get("body") ?? "").trim(),
      status: String(data.get("status") ?? "DRAFT"),
      coverUrl: String(data.get("coverUrl") ?? "") || null,
    };
    start(async () => {
      const res = await fetch("/api/admin/news", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        setError(b.error ?? "Не удалось сохранить");
        return;
      }
      router.replace("/admin/news");
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[2fr_1fr]">
        <Field label="Заголовок">
          <Input
            required
            minLength={4}
            value={title}
            onChange={(e) => {
              setTitle(e.currentTarget.value);
              setSlug(slugify(e.currentTarget.value));
            }}
          />
        </Field>
        <Field label="Slug">
          <Input
            required
            value={slug}
            onChange={(e) => setSlug(e.currentTarget.value)}
            pattern="[a-z0-9-]+"
          />
        </Field>
      </div>
      <Field label="Статус">
        <Select name="status" defaultValue="DRAFT">
          <option value="DRAFT">Черновик</option>
          <option value="PUBLISHED">Опубликовать</option>
          <option value="ARCHIVED">В архив</option>
        </Select>
      </Field>
      <Field label="Обложка (URL)">
        <Input name="coverUrl" type="url" placeholder="https://..." />
      </Field>
      <Field label="Анонс">
        <Textarea name="excerpt" rows={3} required minLength={10} maxLength={280} />
      </Field>
      <Field label="Текст">
        <Textarea name="body" rows={14} required minLength={20} />
      </Field>
      {error ? (
        <div className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-brand-200">
          {error}
        </div>
      ) : null}
      <Button type="submit" size="lg" loading={pending}>
        Сохранить
      </Button>
    </form>
  );
}
