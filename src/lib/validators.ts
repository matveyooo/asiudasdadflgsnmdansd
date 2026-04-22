import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Некорректный email")
  .max(254);

export const passwordSchema = z
  .string()
  .min(10, "Минимум 10 символов")
  .max(128, "Слишком длинный пароль")
  .refine((v) => /[a-z]/.test(v) && /[A-Z]/.test(v) && /\d/.test(v), {
    message: "Пароль должен содержать строчные, заглавные буквы и цифры",
  });

export const nicknameSchema = z
  .string()
  .trim()
  .min(2, "Минимум 2 символа")
  .max(24, "Максимум 24 символа")
  .regex(/^[A-Za-z0-9_.\-]+$/, "Только латиница, цифры, _ . -");

export const displayNameSchema = z
  .string()
  .trim()
  .min(2)
  .max(48);

export const registerSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    displayName: displayNameSchema,
    nickname: nicknameSchema,
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Пароли не совпадают",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Введите пароль"),
});

export const tournamentCreateSchema = z.object({
  name: z.string().trim().min(3).max(120),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).min(3).max(80),
  game: z.enum(["CS2", "DOTA2", "VALORANT", "RUST"]).default("CS2"),
  format: z
    .enum(["SINGLE_ELIMINATION", "DOUBLE_ELIMINATION", "ROUND_ROBIN", "SWISS"])
    .default("SINGLE_ELIMINATION"),
  description: z.string().max(8000).optional().nullable(),
  rules: z.string().max(16000).optional().nullable(),
  prizePool: z.coerce.number().int().min(0).max(1_000_000_000).default(0),
  currency: z.enum(["RUB", "USD", "EUR"]).default("RUB"),
  teamSize: z.coerce.number().int().min(1).max(10).default(5),
  maxTeams: z.coerce.number().int().min(2).max(256).default(16),
  city: z.string().max(80).optional().nullable(),
  registrationOpensAt: z.coerce.date().optional().nullable(),
  registrationClosesAt: z.coerce.date().optional().nullable(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date().optional().nullable(),
});

export const teamCreateSchema = z.object({
  name: z.string().trim().min(2).max(64),
  tag: z
    .string()
    .trim()
    .min(2)
    .max(8)
    .regex(/^[A-Za-z0-9]+$/),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).min(2).max(64),
  game: z.enum(["CS2", "DOTA2", "VALORANT", "RUST"]).default("CS2"),
  city: z.string().max(80).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
});

export const newsCreateSchema = z.object({
  title: z.string().trim().min(4).max(180),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).min(3).max(200),
  excerpt: z.string().trim().min(10).max(280),
  body: z.string().trim().min(20).max(50_000),
  coverUrl: z.string().url().optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
});

export const matchUpdateSchema = z.object({
  homeScore: z.coerce.number().int().min(0).max(99),
  awayScore: z.coerce.number().int().min(0).max(99),
  status: z
    .enum(["SCHEDULED", "LIVE", "FINISHED", "WALKOVER", "CANCELLED"])
    .default("FINISHED"),
  map: z.string().max(40).optional().nullable(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type TournamentCreateInput = z.infer<typeof tournamentCreateSchema>;
export type TeamCreateInput = z.infer<typeof teamCreateSchema>;
export type NewsCreateInput = z.infer<typeof newsCreateSchema>;
export type MatchUpdateInput = z.infer<typeof matchUpdateSchema>;
