// Fills the empty languages of the texts that are kept in the database (process, finishes, stones,
// projects, address), from scripts/translations.json. A text that is already written is never changed.
//
//   npm run translations:fill               shows what is missing, changes nothing
//   npm run translations:fill -- --apply    writes the missing translations
//
// Stone names are left out: they are trade names, and the site shows the English one.

import fs from "node:fs";
import { PrismaNeon } from "@prisma/adapter-neon";
import { routing } from "../i18n/routing";
import { CONTENT_GROUPS, isTranslated } from "../lib/admin/content-groups";
import { PrismaClient, type Prisma } from "../lib/generated/prisma/client";
import translations from "./translations.json";

type Texts = Record<string, string>;
type Row = { id: number } & Record<string, unknown>;

const BY_ENGLISH: Record<string, Texts> = translations;
const apply = process.argv.includes("--apply");
let filled = 0;
const missing: string[] = [];

// The same text with its empty languages filled, or null when there is nothing to add.
function fill(texts: Texts, where: string): Texts | null {
  const known = BY_ENGLISH[texts.en?.trim()] ?? {};
  const empty = routing.locales.filter((locale) => texts.en && !texts[locale]);
  const added = empty.filter((locale) => known[locale]);
  const left = empty.filter((locale) => !known[locale]);
  if (left.length > 0) missing.push(`${where} (${left.join(", ")}): ${texts.en}`);
  if (added.length === 0) return null;
  filled += added.length;
  return { ...texts, ...Object.fromEntries(added.map((locale) => [locale, known[locale]])) };
}

async function fillRows(
  what: string,
  rows: Row[],
  columns: string[],
  save: (id: number, data: Record<string, Prisma.InputJsonValue>) => Promise<unknown>,
) {
  let changed = 0;
  for (const row of rows) {
    const data: Record<string, Prisma.InputJsonValue> = {};
    for (const column of columns) {
      const value = row[column];
      const where = `${what} ${row.id}, ${column}`;
      if (Array.isArray(value)) {
        const items = (value as Texts[]).map((item) => fill(item, where));
        if (items.some(Boolean)) data[column] = items.map((item, i) => item ?? value[i]);
      } else if (value) {
        const texts = fill(value as Texts, where);
        if (texts) data[column] = texts;
      }
    }
    if (Object.keys(data).length === 0) continue;
    changed++;
    if (apply) await save(row.id, data);
  }
  console.log(`  ${what}: ${changed} of ${rows.length}`);
}

async function main() {
  // The same files as the site, and .env.local wins.
  for (const file of [".env.local", ".env"]) if (fs.existsSync(file)) process.loadEnvFile(file);
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is missing in .env.");
  const db = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });

  try {
    console.log(apply ? "Rows filled:" : "Rows with empty languages that can be filled:");
    const keys = CONTENT_GROUPS.flatMap((group) => group.fields)
      .filter(isTranslated)
      .map((field) => field.key);
    await fillRows(
      "website texts",
      await db.contentBlock.findMany({ where: { key: { in: keys } } }),
      ["text"],
      (id, data) => db.contentBlock.update({ where: { id }, data }),
    );
    await fillRows("finishes", await db.finish.findMany(), ["name", "description"], (id, data) =>
      db.finish.update({ where: { id }, data }),
    );
    await fillRows(
      "stones",
      await db.stone.findMany(),
      ["description", "finishNote", "finishCombos"],
      (id, data) => db.stone.update({ where: { id }, data }),
    );
    await fillRows(
      "projects",
      await db.project.findMany(),
      ["title", "location", "sector", "quantity", "description"],
      (id, data) => db.project.update({ where: { id }, data }),
    );
    await fillRows("project photos", await db.projectImage.findMany(), ["caption"], (id, data) =>
      db.projectImage.update({ where: { id }, data }),
    );
  } finally {
    await db.$disconnect();
  }

  if (missing.length > 0) {
    console.log(`\nStill without a translation (write them in the dashboard):\n  ${missing.join("\n  ")}`);
  }
  console.log(
    apply
      ? `\nDone: ${filled} translations added.`
      : `\nNothing was changed. To add these ${filled} translations: npm run translations:fill -- --apply`,
  );
}

main().catch((error) => {
  console.error(`It did not finish.\n${error instanceof Error ? error.message : error}`);
  process.exit(1);
});
