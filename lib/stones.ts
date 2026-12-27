import { cache } from "react";
import type { CollectionStone } from "@/components/collection/filters";
import { db } from "@/lib/db";
import { getProjectCover, getProjectGallery } from "@/lib/project-images";
import { getStoneImage, hasStonePhoto } from "@/lib/stone-images";
import { pickText } from "@/lib/translations";

const MENU_STONES_PER_TYPE = 8;

export type MenuStone = { slug: string; name: string; image: string };

export type StoneMenu = {
  marble: MenuStone[];
  granite: MenuStone[];
  featured: MenuStone | null;
  total: number;
};

// The stones shown in the "Collection" menu of the header.
export async function getStoneMenu(locale: string): Promise<StoneMenu> {
  const rows = await db.stone.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { position: "asc" },
    select: { slug: true, name: true, type: true, featuredRank: true },
  });

  const items = rows.map(({ slug, name, type, featuredRank }) => ({
    type,
    featuredRank,
    stone: {
      slug,
      name: pickText(name, locale),
      image: getStoneImage(slug, type),
    },
  }));

  const firstOfType = (type: string) =>
    items
      .filter((item) => item.type === type)
      .slice(0, MENU_STONES_PER_TYPE)
      .map((item) => item.stone);

  return {
    marble: firstOfType("marble"),
    granite: firstOfType("granite"),
    // "Stone of the season" is the stone with featured rank 1.
    featured: items.find((item) => item.featuredRank === 1)?.stone ?? null,
    total: items.length,
  };
}

export type StoneCardData = {
  slug: string;
  name: string;
  type: string;
  image: string;
  hasPhoto: boolean;
  finishes: string[];
};

const CARD_FINISHES = 3;

// The stones chosen for the home page, in their featured order (1, 2, 3).
export async function getFeaturedStones(locale: string): Promise<StoneCardData[]> {
  const rows = await db.stone.findMany({
    where: { status: "PUBLISHED", featuredRank: { not: null } },
    orderBy: { featuredRank: "asc" },
    select: {
      slug: true,
      name: true,
      type: true,
      finishes: {
        orderBy: { position: "asc" },
        take: CARD_FINISHES,
        select: { name: true },
      },
    },
  });

  return rows.map(({ slug, name, type, finishes }) => ({
    slug,
    name: pickText(name, locale),
    type,
    image: getStoneImage(slug, type),
    hasPhoto: hasStonePhoto(slug),
    finishes: finishes.map((finish) => pickText(finish.name, locale)),
  }));
}

// Every published stone, in the collection's order, and the list of finishes we offer.
export async function getCollection(locale: string) {
  const [rows, finishes] = await Promise.all([
    db.stone.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { position: "asc" },
      select: { slug: true, name: true, type: true, featuredRank: true },
    }),
    db.finish.findMany({
      orderBy: { position: "asc" },
      select: { slug: true, name: true },
    }),
  ]);

  const stones = rows.map(({ slug, name, type, featuredRank }) => {
    const card: StoneCardData = {
      slug,
      name: pickText(name, locale),
      type,
      image: getStoneImage(slug, type),
      hasPhoto: hasStonePhoto(slug),
      finishes: [],
    };
    const filterData: CollectionStone = {
      slug,
      name: card.name,
      searchText: Object.values(name as Record<string, string>).join(" ").toLowerCase(),
      type: type === "granite" ? "granite" : "marble",
      hasPhoto: card.hasPhoto,
      featuredRank,
    };
    return { card, filterData };
  });

  return {
    stones,
    finishes: finishes.map(({ slug, name }) => ({ slug, name: pickText(name, locale) })),
  };
}

export type SampleStone = {
  slug: string;
  name: string;
  type: "marble" | "granite";
  image: string;
};

// Every published stone with its name and picture, in the collection's order.
// Used by the quote form and the sample box.
export const getSampleStones = cache(async (locale: string): Promise<SampleStone[]> => {
  const rows = await db.stone.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { position: "asc" },
    select: { slug: true, name: true, type: true },
  });

  return rows.map(({ slug, name, type }) => ({
    slug,
    name: pickText(name, locale),
    type: type === "granite" ? ("granite" as const) : ("marble" as const),
    image: getStoneImage(slug, type),
  }));
});

// Every published stone and the list of finishes we offer, for the quote form.
export async function getQuoteOptions(locale: string) {
  const [stones, finishes] = await Promise.all([
    getSampleStones(locale),
    db.finish.findMany({
      orderBy: { position: "asc" },
      select: { slug: true, name: true },
    }),
  ]);

  return {
    stones,
    finishes: finishes.map(({ slug, name }) => ({ slug, name: pickText(name, locale) })),
  };
}

// TEMPORARY. The database keeps which finishes a stone has, but not their order.
// These stones lead with another finish than the standard first one, as in the prototype.
const FIRST_FINISH: Record<string, string> = {
  "galala-beige": "honed",
  "galala-extra": "honed",
  khatmia: "honed",
  katrina: "honed",
  "melly-grey-fossils": "honed",
  filetto: "honed",
  "sunny-menia": "sawcut",
};

const RELATED_STONES = 3;

// Everything the stone page shows, or null when there is no published stone with this slug.
// "cache" lets the page and its metadata share one lookup.
export const getStone = cache(async (slug: string, locale: string) => {
  const row = await db.stone.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: {
      name: true,
      type: true,
      description: true,
      finishNote: true,
      finishCombos: true,
      finishes: { orderBy: { position: "asc" }, select: { slug: true, name: true } },
      projects: {
        where: { status: "PUBLISHED" },
        orderBy: { position: "asc" },
        take: 1,
        select: { slug: true, title: true, location: true, quantity: true },
      },
    },
  });
  if (!row) return null;

  const others = await db.stone.findMany({
    where: { status: "PUBLISHED", type: row.type, slug: { not: slug } },
    orderBy: { position: "asc" },
    select: { slug: true, name: true, type: true },
  });
  // Stones with a photo first; otherwise the collection's order.
  const related: StoneCardData[] = others
    .sort((a, b) => Number(hasStonePhoto(b.slug)) - Number(hasStonePhoto(a.slug)))
    .slice(0, RELATED_STONES)
    .map((other) => ({
      slug: other.slug,
      name: pickText(other.name, locale),
      type: other.type,
      image: getStoneImage(other.slug, other.type),
      hasPhoto: hasStonePhoto(other.slug),
      finishes: [],
    }));

  const first = FIRST_FINISH[slug];
  const finishes = [...row.finishes]
    .sort((a, b) => Number(b.slug === first) - Number(a.slug === first))
    .map((finish) => ({ slug: finish.slug, name: pickText(finish.name, locale) }));

  const project = row.projects[0];

  return {
    slug,
    name: pickText(row.name, locale),
    type: row.type === "granite" ? ("granite" as const) : ("marble" as const),
    image: getStoneImage(slug, row.type),
    hasPhoto: hasStonePhoto(slug),
    description: pickText(row.description, locale),
    finishNote: pickText(row.finishNote, locale),
    combos: ((row.finishCombos ?? []) as unknown[]).map((combo) => pickText(combo, locale)),
    finishes,
    project: project
      ? {
          slug: project.slug,
          title: pickText(project.title, locale),
          location: pickText(project.location, locale),
          quantity: pickText(project.quantity, locale),
          cover: getProjectCover(project.slug),
          photos: getProjectGallery(project.slug),
        }
      : null,
    related,
  };
});
