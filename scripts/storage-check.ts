// Tries the photo storage of the dashboard with a small test file.
//
//   npm run storage:check

import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { deleteFile, isStorageReady, readFile, saveFile } from "../lib/storage";

async function main() {
  // The same files as the site, and .env.local wins.
  for (const file of [".env.local", ".env"]) if (fs.existsSync(file)) process.loadEnvFile(file);
  if (!isStorageReady()) {
    throw new Error('Not connected: run "npx vercel env pull .env.local" first (see README.md).');
  }

  const key = `storage-check-${randomUUID()}.webp`;
  await saveFile(key, Buffer.from("test"), "image/webp");
  try {
    const file = await readFile(key);
    if (!file || (await new Response(file).text()) !== "test") {
      throw new Error("The test file did not come back.");
    }
  } finally {
    await deleteFile(key);
  }
  console.log("The photo storage works. Restart the site, then upload photos in /admin.");
}

main().catch((error) => {
  console.error(`The photo storage does not work.\n${error instanceof Error ? error.message : error}`);
  process.exit(1);
});
