// Checks the photos on every page at phone and laptop size.
//
//   npm run build && npm start        (in one terminal)
//   npm run check:images              (in another; once: npx playwright install chromium)
//
// It fails when a photo is sent smaller than its space needs although the original is bigger,
// when a photo is compressed below MIN_QUALITY or does not load, or when a page's first load is
// heavier than the limit. Originals that are too small are listed at the end: ask the client
// for bigger ones. It cannot tell whether a file was already saved badly before it was added.
//
// Settings: BASE_URL (default http://localhost:3000). The weight limits are in SCREENS below.

import { chromium } from "playwright";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const START = "/en"; // the photos are the same in every language
const MAX_PAGES = 80;
const MIN_QUALITY = 80; // keep in step with images.qualities in next.config.ts
const TOLERANCE = 1.1; // a photo stretched less than this looks the same
const MIN_BOX = 100; // thumbnails narrower than this (in CSS px) are not checked
const LARGEST = 2560; // keep in step with images.deviceSizes in next.config.ts
// pixelRatio: how many real pixels the screen has for each CSS pixel.
// limitKB: the most that a page's photos may weigh before the visitor scrolls,
// with every photo of the home page banner included.
const SCREENS = [
  { name: "phone", viewport: { width: 390, height: 844 }, pixelRatio: 3, limitKB: 950 },
  { name: "laptop", viewport: { width: 1440, height: 900 }, pixelRatio: 2, limitKB: 1400 },
];
// Photos must be sharp at 2 pixels per CSS pixel. The eye does not see the difference at 3.
const SHARP = 2;

async function launch() {
  try {
    return await chromium.launch();
  } catch {
    try {
      return await chromium.launch({ channel: "chrome" });
    } catch {
      console.error("No browser found. Run once: npx playwright install chromium");
      process.exit(2);
    }
  }
}

const settle = async (page) => {
  await page.waitForLoadState("networkidle");
  // The network can go quiet before the last photo is drawn.
  await page
    .waitForFunction(() => [...document.images].every((i) => i.loading === "lazy" || i.complete))
    .catch(() => {});
};

// Every photo that has a box on the page, with what was received and what the original holds.
const readPhotos = (page) =>
  page.evaluate(
    async ([ratio, minBox]) => {
      const sizeOf = (src) =>
        new Promise((resolve) => {
          const image = new Image();
          image.onload = () => resolve({ w: image.naturalWidth, h: image.naturalHeight });
          image.onerror = () => resolve(null);
          image.src = src;
        });
      const photos = [];
      for (const img of document.images) {
        const boxW = img.offsetWidth;
        const boxH = img.offsetHeight;
        const sent = img.currentSrc;
        if (boxW < minBox || !sent || sent.startsWith("data:")) continue;
        const url = new URL(sent);
        const resized = url.pathname.endsWith("/_next/image");
        const source = resized ? url.searchParams.get("url") : url.pathname;
        const quality = resized ? Number(url.searchParams.get("q")) : 100;
        if (source.endsWith(".svg")) continue;
        const [got, original] = [await sizeOf(sent), await sizeOf(source)];
        if (!got || !original) {
          photos.push({ source, broken: true });
          continue;
        }
        // A photo cropped to fill a box ("cover") must be as wide as the box is tall times its shape.
        const cover = getComputedStyle(img).objectFit === "cover";
        const width = cover ? Math.max(boxW, (boxH * original.w) / original.h) : boxW;
        photos.push({ source, quality, got: got.w, original: original.w, needs: Math.round(width * ratio) });
      }
      return photos;
    },
    [SHARP, MIN_BOX],
  );

async function checkPage(browser, screen, path) {
  // "Reduced motion" keeps the banner still, so each run measures the same thing.
  // Its hidden photos are downloaded, weighed and checked all the same.
  const context = await browser.newContext({
    viewport: screen.viewport,
    deviceScaleFactor: screen.pixelRatio,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const downloads = [];
  page.on("response", (response) => {
    if (response.request().resourceType() !== "image") return;
    downloads.push(response.body().then((body) => body.length, () => 0));
  });

  const response = await page.goto(BASE + path, { timeout: 90_000 });
  if (!response?.ok()) {
    await context.close();
    return { error: `page answered ${response?.status()}`, photos: [], kb: 0, links: [] };
  }
  await settle(page);
  const kb = Math.round((await Promise.all(downloads)).reduce((a, b) => a + b, 0) / 1024);

  const links = await page.$$eval("a[href]", (anchors) => anchors.map((a) => a.pathname));

  // Now load everything further down.
  await page.$$eval("img[loading=lazy]", (images) => images.forEach((i) => (i.loading = "eager")));
  await settle(page);
  const photos = await readPhotos(page);

  await context.close();
  return { photos, kb, links };
}

const browser = await launch();
try {
  const probe = await fetch(BASE + START).catch(() => null);
  if (!probe) {
    console.error(`Nothing answers at ${BASE}. Start the site first: npm run build && npm start`);
    process.exit(2);
  }

  const problems = new Map(); // problem -> the pages it was found on
  const tooSmall = new Map(); // original photo -> what it has and the most any space needs
  const paths = [START];
  let checked = 0;

  for (let i = 0; i < paths.length && i < MAX_PAGES; i++) {
    const path = paths[i];
    const weights = [];
    let failed = false;
    for (const screen of SCREENS) {
      const result = await checkPage(browser, screen, path);
      const found = new Set();
      if (result.error) found.add(result.error);
      if (result.kb > screen.limitKB) {
        found.add(`first load is over ${screen.limitKB} KB of photos`);
      }
      for (const photo of result.photos) {
        if (photo.broken) {
          found.add(`${photo.source} did not load`);
          continue;
        }
        if (photo.quality < MIN_QUALITY) {
          found.add(`${photo.source}: compressed at quality ${photo.quality}, expected ${MIN_QUALITY}`);
        }
        const possible = Math.min(photo.needs, photo.original, LARGEST);
        if (photo.got * TOLERANCE < possible) {
          found.add(`${photo.source}: sent ${photo.got}px, could be ${possible}px. Check its "sizes"`);
        }
        if (photo.original * TOLERANCE < photo.needs) {
          const known = tooSmall.get(photo.source);
          tooSmall.set(photo.source, {
            has: photo.original,
            needs: Math.max(photo.needs, known?.needs ?? 0),
          });
        }
      }
      for (const problem of found) {
        const key = `${screen.name}: ${problem}`;
        problems.set(key, [...(problems.get(key) ?? []), path]);
        failed = true;
      }
      weights.push(`${screen.name} ${String(result.kb).padStart(4)} KB`);
      for (const link of result.links) {
        if ((link === START || link.startsWith(`${START}/`)) && !paths.includes(link)) paths.push(link);
      }
    }
    checked++;
    console.log(`${failed ? "FAIL" : "ok  "}  ${weights.join("   ")}   ${path}`);
  }

  if (problems.size) {
    console.log("\nProblems:");
    for (const [problem, pages] of problems) {
      const where = pages.length > 1 ? `${pages.length} pages, for example ${pages[0]}` : pages[0];
      console.log(`  ${problem}  (${where})`);
    }
  }

  if (tooSmall.size) {
    console.log("\nOriginals that are too small (not a failure, ask for bigger photos):");
    for (const [source, { has, needs }] of [...tooSmall].sort()) {
      console.log(`  ${source}  has ${has}px, needs up to ${needs}px wide`);
    }
  }
  if (paths.length > MAX_PAGES) console.log(`\nOnly the first ${MAX_PAGES} of ${paths.length} pages were checked.`);
  console.log(`\n${checked} pages checked. ${problems.size ? `FAILED: ${problems.size} problems.` : "All passed."}`);
  process.exitCode = problems.size ? 1 : 0;
} finally {
  await browser.close();
}
