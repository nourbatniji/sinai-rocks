import "server-only";
import type { Texts } from "@/lib/admin/forms";
import { PHOTO, type Photo } from "@/lib/admin/photos";
import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";
import { toStoneType, type StoneType } from "@/lib/domain";
import { STONE_CARD, toStone } from "@/lib/stones";
import { pickText } from "@/lib/translations";

export type StoneFilters = { q: string; type: string; status: string };

export async function getStoneList({ q, type, status }: StoneFilters) {
  await requireAdmin();

  const rows = await db.stone.findMany({
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: {
      ...STONE_CARD,
      id: true,
      status: true,
      featuredRank: true,
      _count: { select: { finishes: true } },
    },
  });

  const search = q.trim().toLowerCase();
  const stones = rows
    .filter(
      (row) =>
        (!type || row.type === type) &&
        (!status || row.status === status) &&
        Object.values(row.name as Texts).join(" ").toLowerCase().includes(search),
    )
    .map((row) => ({
      ...toStone(row, "en"),
      id: row.id,
      arabic: (row.name as Texts).ar ?? "",
      published: row.status === "PUBLISHED",
      featuredRank: row.featuredRank,
      finishes: row._count.finishes,
    }));

  return { stones, total: rows.length };
}

export type StoneDetails = {
  id: number;
  slug: string;
  type: StoneType;
  name: Texts;
  description: Texts | null;
  finishNote: Texts | null;
  combos: Texts[];
  finishes: string[]; // finish ids
  status: string;
  featuredRank: number | null;
  place: number;
  projects: string[]; // names of the projects that show it
  image: string; // what the website shows now
  photo: Photo | null; // the uploaded photo
};

export async function getStoneDetails(id: number): Promise<StoneDetails | null> {
  await requireAdmin();

  const [row, all] = await Promise.all([
    db.stone.findUnique({
      where: { id },
      select: {
        ...STONE_CARD,
        image: PHOTO,
        description: true,
        finishNote: true,
        finishCombos: true,
        status: true,
        featuredRank: true,
        finishes: { select: { id: true } },
        projects: { select: { title: true } },
      },
    }),
    db.stone.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }], select: { id: true } }),
  ]);
  if (!row) return null;

  return {
    id,
    slug: row.slug,
    type: toStoneType(row.type),
    name: row.name as Texts,
    description: row.description as Texts | null,
    finishNote: row.finishNote as Texts | null,
    combos: (row.finishCombos ?? []) as Texts[],
    finishes: row.finishes.map((finish) => String(finish.id)),
    status: row.status,
    featuredRank: row.featuredRank,
    place: all.findIndex((stone) => stone.id === id) + 1,
    projects: row.projects.map((project) => pickText(project.title, "en")),
    image: toStone(row, "en").image,
    photo: row.image,
  };
}
