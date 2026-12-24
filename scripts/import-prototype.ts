// One-off import of the approved prototype's content into the database.
//
//   npm run import:prototype
//       Dry run (default): reads and checks the prototype, prints what it would write.
//       Never connects to a database.
//
//   npm run import:prototype -- --apply
//       Writes to the database that DATABASE_URL points to, after you type "yes".
//
//   npm run import:prototype -- ../some/other/Sinai-Rock-UI-v5 --apply
//       Same, with the prototype folder given explicitly.
//
// The prototype folder is only read, never changed.
//
// Re-running is safe: rows are matched by slug / key, so nothing is duplicated, and
// "status" is never overwritten (a stone you set to DRAFT stays a draft). It does reset
// the text fields to the prototype's, so do not re-run it once people edit content in
// the dashboard.
//
// Not imported yet (needs the R2 image upload first, or is decided when the page is built):
//   - stone photos, project gallery images and their captions, process images
//   - home page and about page copy
//   - the "brief" / "installation" text on the project page (the prototype shows the
//     same Courtyard House text on every project)

import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import readline from "node:readline/promises";
import { PrismaNeon } from "@prisma/adapter-neon";
import { z } from "zod";
import { Prisma, PrismaClient } from "../lib/generated/prisma/client";

// ---------------------------------------------------------------------------
// Reading the prototype
// ---------------------------------------------------------------------------

// Translated text: English is required, other languages are optional.
const Tr = z.object({ en: z.string().min(1), ar: z.string().min(1) }).catchall(z.string());
type Translated = Record<string, string>;

const Slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

const StoneIn = z.object({
  id: Slug,
  en: z.string().min(1),
  ar: z.string().min(1),
  type: z.enum(["marble", "granite"]),
  photo: z.boolean(),
  fins: z.array(Slug).min(1),
  combos: z.array(Tr).optional(),
  finNote: Tr.optional(),
  desc: Tr.optional(),
  featured: z.number().int().min(1).optional(),
});

const ProjectIn = z.object({
  id: Slug,
  en: z.string().min(1),
  ar: z.string().min(1),
  loc: Tr,
  sector: Tr,
  year: z.string().regex(/^\d{4}$/),
  stone: Slug,
  qty: Tr,
  gallery: z.array(z.tuple([z.string(), Tr])),
});

const PROCESS_KEYS = ["quarry", "block", "slab", "finish", "delivery"] as const;
const ProcessIn = z.object({
  k: z.enum(PROCESS_KEYS),
  en: z.string().min(1),
  ar: z.string().min(1),
  d: Tr,
  a: Tr,
  b: Tr,
});

const PrototypeData = z.object({
  stones: z.array(StoneIn),
  projects: z.array(ProjectIn),
  process: z.array(ProcessIn),
});

const FinishNames = z.record(Slug, z.tuple([z.string().min(1), z.string().min(1)]));

// Contact details and home-page numbers from the prototype's app.js (contact block and
// home() trust strip). Each value is checked against app.js below, so a typo here fails
// the dry run instead of reaching the database.
const CONTACT: Record<string, Translated> = {
  "contact.email": { en: "export@sinairock.com" },
  "contact.phone": { en: "+20 111 333 4849" },
  "contact.whatsapp": { en: "+20 113 002 0032" },
  "contact.address": {
    en: "Arab Saed Industrial Zone, Giza, Egypt",
    ar: "المنطقة الصناعية بعرب أبو ساعد، الجيزة، مصر",
  },
};
const STATS: Record<string, Translated> = {
  "stats.founded": { en: "2021" },
  "stats.countries": { en: "32" },
};

// Runs the prototype's own files in an empty sandbox and returns plain data.
function plain(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value));
}

function readPrototype(dir: string) {
  const dataPath = path.join(dir, "assets", "data.js");
  const appPath = path.join(dir, "assets", "app.js");
  for (const p of [dataPath, appPath]) {
    if (!fs.existsSync(p)) throw new Error(`Prototype file not found: ${p}`);
  }

  const sandbox: { window: { SR?: unknown } } = { window: {} };
  vm.runInNewContext(fs.readFileSync(dataPath, "utf8"), sandbox);

  const appJs = fs.readFileSync(appPath, "utf8");
  const finLine = appJs.match(/^const FIN = (\{.*\});\s*$/m);
  if (!finLine) throw new Error("Could not find the `const FIN = {...}` line in app.js");

  return {
    sr: plain(sandbox.window.SR),
    fin: plain(vm.runInNewContext(`(${finLine[1]})`)),
    appJs,
  };
}

// ---------------------------------------------------------------------------
// Building the rows
// ---------------------------------------------------------------------------

function buildPlan(dir: string) {
  const { sr, fin, appJs } = readPrototype(dir);
  const errors: string[] = [];

  const data = PrototypeData.safeParse(sr);
  const finishNames = FinishNames.safeParse(fin);
  if (!data.success) errors.push(`data.js:\n${z.prettifyError(data.error)}`);
  if (!finishNames.success) errors.push(`FIN in app.js:\n${z.prettifyError(finishNames.error)}`);
  if (!data.success || !finishNames.success) return { errors };

  const { stones, projects, process: stages } = data.data;
  const finishSlugs = new Set(Object.keys(finishNames.data));

  const dupes = (items: string[]) => items.filter((v, i) => items.indexOf(v) !== i);
  for (const d of dupes(stones.map((s) => s.id))) errors.push(`Duplicate stone slug: ${d}`);
  for (const d of dupes(projects.map((p) => p.id))) errors.push(`Duplicate project slug: ${d}`);
  for (const s of stones) {
    for (const f of s.fins) {
      if (!finishSlugs.has(f)) errors.push(`Stone "${s.id}" uses unknown finish "${f}"`);
    }
    if (dupes(s.fins).length) errors.push(`Stone "${s.id}" lists a finish twice`);
  }
  const stoneSlugs = new Set(stones.map((s) => s.id));
  for (const p of projects) {
    if (!stoneSlugs.has(p.stone)) errors.push(`Project "${p.id}" points to unknown stone "${p.stone}"`);
  }
  if (stages.map((s) => s.k).sort().join() !== [...PROCESS_KEYS].sort().join()) {
    errors.push(`Process must have exactly these stages once each: ${PROCESS_KEYS.join(", ")}`);
  }
  for (const [key, text] of Object.entries(CONTACT)) {
    for (const value of Object.values(text)) {
      if (!appJs.includes(value)) errors.push(`${key}: "${value}" is not in app.js`);
    }
  }
  for (const [key, text] of Object.entries(STATS)) {
    if (!appJs.includes(`<b>${text.en}</b>`)) errors.push(`${key}: "${text.en}" is not in app.js`);
  }
  if (errors.length) return { errors };

  const finishes = Object.entries(finishNames.data).map(([slug, [en, ar]], position) => ({
    slug,
    name: { en, ar },
    position,
  }));

  const stoneRows = stones.map((s, position) => ({
    slug: s.id,
    type: s.type,
    name: { en: s.en, ar: s.ar },
    description: s.desc ?? null,
    finishNote: s.finNote ?? null,
    finishCombos: s.combos ?? null,
    featuredRank: s.featured ?? null,
    position,
    finishSlugs: s.fins,
  }));

  const projectRows = projects.map((p, position) => ({
    slug: p.id,
    title: { en: p.en, ar: p.ar },
    location: p.loc,
    sector: p.sector,
    year: Number(p.year),
    quantity: p.qty,
    stoneSlug: p.stone,
    position,
  }));

  const blocks: { key: string; text: Translated }[] = [];
  for (const stage of stages) {
    blocks.push(
      { key: `process.${stage.k}.title`, text: { en: stage.en, ar: stage.ar } },
      { key: `process.${stage.k}.description`, text: stage.d },
      { key: `process.${stage.k}.detail`, text: stage.a },
      { key: `process.${stage.k}.service`, text: stage.b },
    );
  }
  for (const [key, text] of Object.entries({ ...CONTACT, ...STATS })) blocks.push({ key, text });

  const skipped = {
    realStonePhotos: stones.filter((s) => s.photo).length,
    placeholderStones: stones.filter((s) => !s.photo).length,
    galleryImages: projects.reduce((n, p) => n + p.gallery.length, 0),
    processImages: stages.length,
  };

  return { errors, finishes, stoneRows, projectRows, blocks, skipped };
}

// ---------------------------------------------------------------------------
// Writing to the database
// ---------------------------------------------------------------------------

type Plan = Required<Omit<ReturnType<typeof buildPlan>, "errors">>;

const json = (value: unknown) =>
  value === null || value === undefined ? Prisma.DbNull : (value as Prisma.InputJsonValue);

async function writePlan(plan: Plan, connectionString: string) {
  const db = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
  try {
    for (const f of plan.finishes) {
      await db.finish.upsert({
        where: { slug: f.slug },
        create: { slug: f.slug, name: f.name, position: f.position },
        update: { name: f.name, position: f.position },
      });
    }
    console.log(`  finishes:       ${plan.finishes.length}`);

    for (const s of plan.stoneRows) {
      const content = {
        type: s.type,
        name: s.name,
        description: json(s.description),
        finishNote: json(s.finishNote),
        finishCombos: json(s.finishCombos),
        featuredRank: s.featuredRank,
        position: s.position,
      };
      const finishes = s.finishSlugs.map((slug) => ({ slug }));
      await db.stone.upsert({
        where: { slug: s.slug },
        create: { slug: s.slug, ...content, status: "PUBLISHED", finishes: { connect: finishes } },
        update: { ...content, finishes: { set: finishes } },
      });
    }
    console.log(`  stones:         ${plan.stoneRows.length}`);

    for (const p of plan.projectRows) {
      const content = {
        title: p.title,
        location: p.location,
        sector: p.sector,
        year: p.year,
        quantity: p.quantity,
        position: p.position,
        stone: { connect: { slug: p.stoneSlug } },
      };
      await db.project.upsert({
        where: { slug: p.slug },
        create: { slug: p.slug, ...content, status: "PUBLISHED" },
        update: content,
      });
    }
    console.log(`  projects:       ${plan.projectRows.length}`);

    for (const b of plan.blocks) {
      await db.contentBlock.upsert({
        where: { key: b.key },
        create: { key: b.key, text: b.text },
        update: { text: b.text },
      });
    }
    console.log(`  content blocks: ${plan.blocks.length}`);
  } finally {
    await db.$disconnect();
  }
}

// ---------------------------------------------------------------------------
// Command line
// ---------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const dir = path.resolve(args.find((a) => !a.startsWith("--")) ?? "../Sinai-Rock-UI-v5");

  console.log(`Prototype folder: ${dir}`);
  const result = buildPlan(dir);
  if (result.errors.length) {
    console.error("\nThe prototype has problems, nothing was written:");
    for (const e of result.errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  const plan = result as Plan;

  const count = (type: string) => plan.stoneRows.filter((s) => s.type === type).length;
  console.log("\nChecked, no problems. Would write:");
  console.log(`  stones:         ${plan.stoneRows.length}  (marble ${count("marble")}, granite ${count("granite")}), all PUBLISHED`);
  console.log(`  finishes:       ${plan.finishes.length}`);
  console.log(`  projects:       ${plan.projectRows.length}`);
  console.log(`  content blocks: ${plan.blocks.length}`);
  console.log("\nFeatured stones:");
  for (const s of plan.stoneRows.filter((x) => x.featuredRank).sort((a, b) => a.featuredRank! - b.featuredRank!)) {
    console.log(`  ${s.featuredRank}. ${s.slug}`);
  }
  console.log("\nLeft for later (needs the R2 image upload):");
  console.log(`  stone photos:        ${plan.skipped.realStonePhotos} real, ${plan.skipped.placeholderStones} placeholders`);
  console.log(`  gallery images:      ${plan.skipped.galleryImages} (with their captions)`);
  console.log(`  process images:      ${plan.skipped.processImages}`);

  if (!apply) {
    console.log("\nDry run only. Nothing was written. Add --apply to write to the database.");
    return;
  }

  const connectionString = process.env["DATABASE_URL"];
  if (!connectionString) throw new Error("DATABASE_URL is not set in .env");
  const target = new URL(connectionString);
  console.log(`\nDatabase: ${target.pathname.slice(1)} on ${target.host}`);
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question('Write the content above to this database? Type "yes" to continue: ');
  rl.close();
  if (answer.trim().toLowerCase() !== "yes") {
    console.log("Cancelled. Nothing was written.");
    return;
  }

  console.log("\nWriting:");
  await writePlan(plan, connectionString);
  console.log("\nDone.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
