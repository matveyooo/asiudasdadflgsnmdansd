import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { newsCreateSchema } from "@/lib/validators";
import { clientIp, fail, handleError, ok } from "@/lib/api";

export async function POST(req: NextRequest) {
  try {
    const session = await requireRole("ADMIN", "MANAGER");
    const body = await req.json();
    const data = newsCreateSchema.parse(body);

    const slugTaken = await prisma.news.findUnique({ where: { slug: data.slug } });
    if (slugTaken) return fail(409, "Slug уже используется");

    const article = await prisma.news.create({
      data: {
        ...data,
        authorId: session.userId,
        publishedAt: data.status === "PUBLISHED" ? new Date() : null,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: "news.create",
        entity: "News",
        entityId: article.id,
        ip: clientIp(req),
      },
    });
    return ok({ article }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
