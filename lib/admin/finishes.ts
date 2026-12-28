import "server-only";
import type { Texts } from "@/lib/admin/forms";
import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";
import { pickText } from "@/lib/translations";

export async function getFinishList() {
  await requireAdmin();

  const rows = await db.finish.findMany({
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { id: true, slug: true, name: true, _count: { select: { stones: true } } },
  });
  return rows.map(({ id, slug, name, _count }) => ({
    id,
    slug,
    name: pickText(name, "en"),
    arabic: (name as Texts).ar ?? "",
    stones: _count.stones,
  }));
}

export async function getFinish(id: number) {
  await requireAdmin();

  const row = await db.finish.findUnique({
    where: { id },
    select: { id: true, slug: true, name: true, position: true, _count: { select: { stones: true } } },
  });
  if (!row) return null;

  const all = await db.finish.findMany({
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { id: true },
  });
  return {
    id,
    slug: row.slug,
    name: row.name as Texts,
    stones: row._count.stones,
    place: all.findIndex((finish) => finish.id === id) + 1,
  };
}
