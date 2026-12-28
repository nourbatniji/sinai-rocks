import { cache } from "react";
import type { CollectionStone } from "@/lib/collection/filters";
import { db } from "@/lib/db";
import { toStoneType, type StoneType } from "@/lib/domain";
import { PHOTO_KEY, uploadedPhoto } from "@/lib/photos";
import { getProjectPhotos, PROJECT_GALLERY } from "@/lib/project-images";
import { getSitePhotos } from "@/lib/site-photos";
import { getStoneImage, hasStonePhoto } from "@/lib/stone-images";
import { pickText } from "@/lib/translations";

// What every list of stones shows: the name in the page's language, the type and the picture.
export type SampleStone = {
  slug: string;
  name: string;
  type: StoneType;
  image: string;
};

export type StoneCardData = SampleStone & {
  hasPhoto: boolean;
  finishes: string[];
};

type StoneRow = { slug: string; name: unknown; type: string; image: { key: string } | null };

// The columns that toStone needs.
export const STONE_CARD = { slug: true, name: true, type: true, image: PHOTO_KEY } as const;

export function toStone(row: StoneRow, locale: string): SampleStone {
  const type = toStoneType(row.type);
  return {
    slug: row.slug,
    name: pickText(row.name, locale),
    type,
    image: uploadedPhoto(row.image) ?? getStoneImage(row.slug, type),
  };
}

// Whether it shows its own photo, not the standard picture of its type.
const hasPhoto = (row: StoneRow) => uploadedPhoto(row.image) !== null || hasStonePhoto(row.slug);

const toStoneCard = (row: StoneRow, locale: string, finishes: string[] = []): StoneCardData => ({
  ...toStone(row, locale),
  hasPhoto: hasPhoto(row),
  finishes,
});

// Every finish we offer, in order.
async function getFinishes(locale: string) {
  const rows = await db.finish.findMany({
    orderBy: { position: "asc" },
    select: { slug: true, name: true },
  });
  return rows.map(({ slug, name }) => ({ slug, name: pickText(name, locale) }));
}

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
    select: { ...STONE_CARD, featuredRank: true },
  });

  const stones = rows.map((row) => toStone(row, locale));
  const firstOfType = (type: StoneType) =>
    stones.filter((stone) => stone.type === type).slice(0, MENU_STONES_PER_TYPE);

  return {
    marble: firstOfType("marble"),
    granite: firstOfType("granite"),
    // "Stone of the season" is the stone with featured rank 1.
    featured: stones[rows.findIndex((row) => row.featuredRank === 1)] ?? null,
    total: stones.length,
  };
}

const CARD_FINISHES = 3;

// The stones chosen for the home page, in their featured order (1, 2, 3).
export async function getFeaturedStones(locale: string): Promise<StoneCardData[]> {
  const rows = await db.stone.findMany({
    where: { status: "PUBLISHED", featuredRank: { not: null } },
    orderBy: { featuredRank: "asc" },
    select: {
      ...STONE_CARD,
      finishes: {
        orderBy: { position: "asc" },
        take: CARD_FINISHES,
        select: { name: true },
      },
    },
  });

  return rows.map((row) =>
    toStoneCard(
      row,
      locale,
      row.finishes.map((finish) => pickText(finish.name, locale)),
    ),
  );
}

// Every published stone, in the collection's order, and the list of finishes we offer.
export async function getCollection(locale: string) {
  const [rows, finishes] = await Promise.all([
    db.stone.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { position: "asc" },
      select: { ...STONE_CARD, featuredRank: true },
    }),
    getFinishes(locale),
  ]);

  const stones = rows.map((row) => {
    const card = toStoneCard(row, locale);
    const filterData: CollectionStone = {
      slug: card.slug,
      name: card.name,
      searchText: Object.values(row.name as Record<string, string>).join(" ").toLowerCase(),
      type: card.type,
      hasPhoto: card.hasPhoto,
      featuredRank: row.featuredRank,
    };
    return { card, filterData };
  });

  return { stones, finishes };
}

// Every published stone with its name and picture, in the collection's order.
// Used by the contact form and the sample box.
export const getSampleStones = cache(async (locale: string): Promise<SampleStone[]> => {
  const rows = await db.stone.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { position: "asc" },
    select: STONE_CARD,
  });

  return rows.map((row) => toStone(row, locale));
});

// Every published stone and the list of finishes we offer, for the contact form.
export async function getContactOptions(locale: string) {
  const [stones, finishes] = await Promise.all([
    getSampleStones(locale),
    getFinishes(locale),
  ]);

  return { stones, finishes };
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
      ...STONE_CARD,
      description: true,
      finishNote: true,
      finishCombos: true,
      finishes: { orderBy: { position: "asc" }, select: { slug: true, name: true } },
      projects: {
        where: { status: "PUBLISHED" },
        orderBy: { position: "asc" },
        take: 1,
        select: {
          slug: true,
          title: true,
          location: true,
          quantity: true,
          gallery: PROJECT_GALLERY,
        },
      },
    },
  });
  if (!row) return null;

  const others = await db.stone.findMany({
    where: { status: "PUBLISHED", type: row.type, slug: { not: slug } },
    orderBy: { position: "asc" },
    select: STONE_CARD,
  });
  // Stones with a photo first; otherwise the collection's order.
  const related: StoneCardData[] = others
    .sort((a, b) => Number(hasPhoto(b)) - Number(hasPhoto(a)))
    .slice(0, RELATED_STONES)
    .map((other) => toStoneCard(other, locale));

  const first = FIRST_FINISH[slug];
  const finishes = [...row.finishes]
    .sort((a, b) => Number(b.slug === first) - Number(a.slug === first))
    .map((finish) => ({ slug: finish.slug, name: pickText(finish.name, locale) }));

  const project = row.projects[0];
  const photos = project && getProjectPhotos(project.slug, project.gallery, locale);
  const sitePhoto = await getSitePhotos();

  return {
    ...toStone(row, locale),
    hasPhoto: hasPhoto(row),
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
          cover: photos.cover,
          // Its own photo, or else the first one of the project's gallery.
          inUse: sitePhoto(`project.${project.slug}.in-use.image`) || photos.figures[0]?.src,
          photos: photos.figures.map((figure) => figure.src),
        }
      : null,
    related,
  };
});
