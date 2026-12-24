import type { CollectionStone } from "@/components/collection/filters";
import { db } from "@/lib/db";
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
