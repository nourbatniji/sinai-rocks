import { db } from "@/lib/db";
import { getProjectCover } from "@/lib/project-images";
import { pickText } from "@/lib/translations";

export type ProjectCardData = {
  slug: string;
  title: string;
  location: string;
  sector: string;
  stoneName: string;
  cover: string | null;
};

// The published projects, in the order set in the database.
export async function getProjectCards(locale: string): Promise<ProjectCardData[]> {
  const rows = await db.project.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { position: "asc" },
    select: {
      slug: true,
      title: true,
      location: true,
      sector: true,
      stone: { select: { name: true } },
    },
  });

  return rows.map(({ slug, title, location, sector, stone }) => ({
    slug,
    title: pickText(title, locale),
    location: pickText(location, locale),
    sector: pickText(sector, locale),
    stoneName: stone ? pickText(stone.name, locale) : "",
    cover: getProjectCover(slug),
  }));
}
