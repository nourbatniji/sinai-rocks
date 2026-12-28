import { del, get, put } from "@vercel/blob";

// The photo storage: one private Vercel Blob store. Server only.
// "npx vercel env pull .env.local" writes its settings, and "npm run storage:check" tries them.

export const isStorageReady = () =>
  Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

// Without the read-write token, the package uses Vercel's own short-lived one.
const options = () => ({
  token: process.env.BLOB_READ_WRITE_TOKEN || undefined,
  abortSignal: AbortSignal.timeout(30_000),
});

const ONE_YEAR = 365 * 24 * 60 * 60; // a file never changes: a new photo gets a new name

export async function saveFile(key: string, body: Buffer, type: string) {
  await put(key, body, {
    ...options(),
    access: "private",
    contentType: type,
    cacheControlMaxAge: ONE_YEAR,
  });
}

// The file's bytes, or null when there is no such file.
export async function readFile(key: string) {
  const file = await get(key, { ...options(), access: "private" });
  return file?.stream ?? null;
}

export async function deleteFile(key: string) {
  await del(key, options());
}
