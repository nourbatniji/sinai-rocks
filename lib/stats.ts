import { getTexts } from "@/lib/content";
import { db } from "@/lib/db";

// The four numbers of the home page strip.
// "Founded" and "countries" are edited as content; stones and finishes are counted from the database.
export async function getSiteStats(locale: string) {
  const [text, stones, finishes] = await Promise.all([
    getTexts(locale),
    db.stone.count({ where: { status: "PUBLISHED" } }),
    db.finish.count(),
  ]);

  return {
    founded: text("stats.founded"),
    countries: text("stats.countries"),
    stones,
    finishes,
  };
}
