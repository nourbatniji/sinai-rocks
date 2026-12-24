import { getContentBlocks } from "@/lib/content";
import { db } from "@/lib/db";
import { pickText } from "@/lib/translations";

// The four numbers of the home page strip.
// "Founded" and "countries" are edited as content; stones and finishes are counted from the database.
export async function getSiteStats(locale: string) {
  const [blocks, stones, finishes] = await Promise.all([
    getContentBlocks(),
    db.stone.count({ where: { status: "PUBLISHED" } }),
    db.finish.count(),
  ]);
  const text = (key: string) =>
    pickText(blocks.find((block) => block.key === key)?.text, locale);

  return {
    founded: text("stats.founded"),
    countries: text("stats.countries"),
    stones,
    finishes,
  };
}
