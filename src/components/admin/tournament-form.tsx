"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Field, Select, Textarea } from "@/components/ui/input";
import { slugify } from "@/lib/utils";

export function TournamentForm() {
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
      slug: String(data.get("slug") ?? slugify(name)),
      game: String(data.get("game") ?? "CS2"),
      format: String(data.get("format") ?? "SINGLE_ELIMINATION"),
      prizePool: Number(data.get("prizePool") ?? 0),
      currency: String(data.get("currency") ?? "RUB"),
      teamSize: Number(data.get("teamSize") ?? 5),
      maxTeams: Number(data.get("maxTeams") ?? 16),
      city: String(data.get("city") ?? "") || null,
      description: String(data.get("description") ?? "") || null,
      rules: String(data.get("rules") ?? "") || null,
      startsAt: String(data.get("startsAt") ?? ""),
      endsAt: String(data.get("endsAt") ?? "") || null,
      registrationOpensAt: String(data.get("regOpens") ?? "") || null,
      registrationClosesAt: String(data.get("regCloses") ?? "") || null,
    };

    start(async () => {
      const res = await fetch("/api/admin/tournaments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "Не удалось создать турнир");
        return;
      }
      const { tournament } = await res.json();
      router.replace(`/admin/tournaments/${tournament.id}` as never);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Field label="Название">
          <Input
            name="name"
            required
            minLength={3}
            value={name}
            onChange={(e) => {
              setName(e.currentTarget.value);
              setSlug(slugify(e.currentTarget.value));
            }}
            placeholder="ProloG Pro League Season 1"
          />
        </Field>
        <Field label="Slug">
          <Input
            name="slug"
            required
            pattern="[a-z0-9-]+"
            minLength={3}
            value={slug}
            onChange={(e) => setSlug(e.currentTarget.value)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <Field label="Дисциплина">
          <Select name="game" defaultValue="CS2">
            <option value="CS2">CS2</option>
            <option value="DOTA2">Dota 2</option>
            <option value="VALORANT">Valorant</option>
            <option value="RUST">Rust</option>
          </Select>
        </Field>
        <Field label="Формат">
          <Select name="format" defaultValue="SINGLE_ELIMINATION">
            <option value="SINGLE_ELIMINATION">Single Elimination</option>
            <option value="DOUBLE_ELIMINATION">Double Elimination</option>
            <option value="ROUND_ROBIN">Round Robin</option>
            <option value="SWISS">Swiss</option>
          </Select>
        </Field>
        <Field label="Размер команды">
          <Input type="number" name="teamSize" defaultValue={5} min={1} max={10} />
        </Field>
        <Field label="Макс. команд">
          <Input type="number" name="maxTeams" defaultValue={16} min={2} max={256} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Field label="Призовой фонд">
          <Input type="number" name="prizePool" defaultValue={0} min={0} />
        </Field>
        <Field label="Валюта">
          <Select name="currency" defaultValue="RUB">
            <option value="RUB">RUB</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </Select>
        </Field>
        <Field label="Город">
          <Input name="city" placeholder="Томск" />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Field label="Открытие регистрации">
          <Input type="datetime-local" name="regOpens" />
        </Field>
        <Field label="Закрытие регистрации">
          <Input type="datetime-local" name="regCloses" />
        </Field>
        <Field label="Начало турнира">
          <Input type="datetime-local" name="startsAt" required />
        </Field>
        <Field label="Окончание">
          <Input type="datetime-local" name="endsAt" />
        </Field>
      </div>

      <Field label="Описание">
        <Textarea name="description" rows={4} />
      </Field>
      <Field label="Регламент">
        <Textarea name="rules" rows={6} />
      </Field>

      {error ? (
        <div className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-brand-200">
          {error}
        </div>
      ) : null}
      <Button type="submit" size="lg" loading={pending}>
        Создать турнир
      </Button>
    </form>
  );
}
