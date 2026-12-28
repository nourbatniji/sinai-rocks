import "server-only";
import type { Texts } from "@/lib/admin/forms";
import { PHOTO, type Photo } from "@/lib/admin/photos";
import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";
import { getProjectPhotos } from "@/lib/project-images";
import { pickText } from "@/lib/translations";

export async function getProjectList() {
  await requireAdmin();

  const rows = await db.project.findMany({
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: {
      id: true,
      title: true,
      location: true,
      year: true,
      status: true,
      stone: { select: { name: true } },
    },
  });
  return rows.map((row) => ({
    id: row.id,
    title: pickText(row.title, "en"),
    location: pickText(row.location, "en"),
    year: row.year,
    stone: row.stone ? pickText(row.stone.name, "en") : "",
    published: row.status === "PUBLISHED",
  }));
}

// The stones a project can point to.
export async function getStoneOptions() {
  await requireAdmin();

  const rows = await db.stone.findMany({
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { id: true, name: true, status: true },
  });
  return rows.map(({ id, name, status }) => ({
    value: String(id),
    label: pickText(name, "en") + (status === "DRAFT" ? " (hidden)" : ""),
  }));
}

export type ProjectDetails = {
  id: number;
  slug: string;
  title: Texts;
  location: Texts | null;
  sector: Texts | null;
  quantity: Texts | null;
  description: Texts | null;
  year: number | null;
  stoneId: number | null;
  status: string;
  place: number;
  photos: { id: number; caption: Texts | null; image: Photo }[]; // the uploaded ones
  cover: string | null; // what the website shows now
  builtIn: number; // how many photos came with the site
};

export async function getProjectDetails(id: number): Promise<ProjectDetails | null> {
  await requireAdmin();

  const [row, all] = await Promise.all([
    db.project.findUnique({
      where: { id },
      include: {
        gallery: {
          orderBy: [{ position: "asc" }, { id: "asc" }],
          select: { id: true, caption: true, image: PHOTO },
        },
      },
    }),
    db.project.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }], select: { id: true } }),
  ]);
  if (!row) return null;

  const builtIn = getProjectPhotos(row.slug, [], "en");
  return {
    id,
    slug: row.slug,
    title: row.title as Texts,
    location: row.location as Texts | null,
    sector: row.sector as Texts | null,
    quantity: row.quantity as Texts | null,
    description: row.description as Texts | null,
    year: row.year,
    stoneId: row.stoneId,
    status: row.status,
    place: all.findIndex((project) => project.id === id) + 1,
    photos: row.gallery.map((item) => ({ ...item, caption: item.caption as Texts | null })),
    cover: getProjectPhotos(row.slug, row.gallery, "en").cover,
    builtIn: Number(builtIn.cover !== null) + builtIn.figures.length,
  };
}
