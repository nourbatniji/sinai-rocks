import { cache } from "react";
import { db } from "@/lib/db";
import { getProjectCover, getProjectFigures } from "@/lib/project-images";
import { getProjectStory } from "@/lib/project-stories";
import { getStoneImage } from "@/lib/stone-images";
import { pickText } from "@/lib/translations";

export type ProjectCardData = {
  slug: string;
  title: string;
  location: string;
  sector: string;
  year: number | null;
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
      year: true,
      stone: { select: { name: true } },
    },
  });

  return rows.map(({ slug, title, location, sector, year, stone }) => ({
    slug,
    title: pickText(title, locale),
    location: pickText(location, locale),
    sector: pickText(sector, locale),
    year,
    stoneName: stone ? pickText(stone.name, locale) : "",
    cover: getProjectCover(slug),
  }));
}

// Everything a project page shows, or null when there is no published project with this slug.
// "cache" lets the page and its metadata share one lookup.
export const getProject = cache(async (slug: string, locale: string) => {
  const rows = await db.project.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { position: "asc" },
    select: {
      slug: true,
      title: true,
      location: true,
      sector: true,
      year: true,
      quantity: true,
      description: true,
      stone: { select: { slug: true, name: true, type: true, status: true } },
    },
  });

  const index = rows.findIndex((row) => row.slug === slug);
  if (index === -1) return null;

  const row = rows[index];
  // "Next project" goes round the list; with one project there is no next one.
  const next = rows.length > 1 ? rows[(index + 1) % rows.length] : null;
  const story = getProjectStory(slug);
  // A draft stone has no page, so it is not shown.
  const stone = row.stone?.status === "PUBLISHED" ? row.stone : null;

  return {
    title: pickText(row.title, locale),
    location: pickText(row.location, locale),
    sector: pickText(row.sector, locale),
    year: row.year,
    quantity: pickText(row.quantity, locale),
    description: pickText(row.description, locale),
    cover: getProjectCover(slug),
    figures: getProjectFigures(slug).map(({ src, caption }) => ({
      src,
      caption: pickText(caption, locale),
    })),
    story: story && {
      finishes: pickText(story.finishes, locale),
      brief: {
        lead: pickText(story.brief.lead, locale),
        text: pickText(story.brief.text, locale),
      },
      installation: {
        lead: pickText(story.installation.lead, locale),
        text: pickText(story.installation.text, locale),
      },
    },
    stone: stone && {
      slug: stone.slug,
      name: pickText(stone.name, locale),
      type: stone.type === "granite" ? ("granite" as const) : ("marble" as const),
      image: getStoneImage(stone.slug, stone.type),
    },
    next: next && {
      slug: next.slug,
      title: pickText(next.title, locale),
      cover: getProjectCover(next.slug),
    },
  };
});
