import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string, locale = "ru-RU"): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

export function formatDateRange(start: Date | string, end?: Date | string | null): string {
  const s = formatDate(start);
  if (!end) return s;
  return `${s} — ${formatDate(end)}`;
}

export function formatNumber(n: number, locale = "ru-RU"): string {
  return new Intl.NumberFormat(locale).format(n);
}

export function formatMoney(
  amount: number,
  currency = "RUB",
  locale = "ru-RU",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function relativeTime(date: Date | string, locale = "ru-RU"): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diff = (d.getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const ranges: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [3600, "minute"],
    [86400, "hour"],
    [604800, "day"],
    [2629800, "week"],
    [31557600, "month"],
    [Number.POSITIVE_INFINITY, "year"],
  ];
  let prev = 1;
  for (const [threshold, unit] of ranges) {
    if (Math.abs(diff) < threshold) {
      return rtf.format(Math.round(diff / prev), unit);
    }
    prev = threshold;
  }
  return rtf.format(Math.round(diff / 31557600), "year");
}
