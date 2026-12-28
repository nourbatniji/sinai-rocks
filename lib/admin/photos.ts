import "server-only";
import { randomUUID } from "node:crypto";
import sharp, { type OutputInfo } from "sharp";
import { db } from "@/lib/db";
import { deleteFile, saveFile } from "@/lib/storage";

// Saving and deleting uploaded photos. The callers check requireAdmin().

// What the dashboard loads with a photo.
export const PHOTO = { select: { id: true, key: true, width: true, height: true } } as const;
export type Photo = { id: number; key: string; width: number; height: number };

export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const LONGEST_SIDE = 3000; // enough for the largest banner on a sharp screen
const SHORTEST_SIDE = 200;
const FORMATS = ["jpeg", "png", "webp"];

// A problem with the photo itself, in words for the person who uploads it.
export class PhotoError extends Error {}

// Checks an upload, shrinks it and keeps it in the photo storage. Returns its new Image row.
// Making the file again also removes what is hidden in it, such as where it was taken.
export async function addPhoto(input: ArrayBuffer, name: string) {
  let result: { data: Buffer; info: OutputInfo };
  try {
    const image = sharp(input, { limitInputPixels: 120_000_000 });
    const { format } = await image.metadata();
    if (!format || !FORMATS.includes(format)) throw new Error(`Unexpected format: ${format}`);
    result = await image
      .rotate() // as the camera was held
      .resize({ width: LONGEST_SIDE, height: LONGEST_SIDE, fit: "inside", withoutEnlargement: true })
      // Nearly lossless: every size that visitors get is made from this file.
      .webp({ quality: 95 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new PhotoError("This file could not be read. Use a JPG, PNG or WebP photo.");
  }

  const { data, info } = result;
  if (Math.min(info.width, info.height) < SHORTEST_SIDE) {
    throw new PhotoError(`This photo is only ${info.width} × ${info.height} pixels. Use a larger one.`);
  }

  const key = `${name}-${randomUUID().slice(0, 13)}.webp`;
  await saveFile(key, data, "image/webp");
  try {
    return await db.image.create({
      data: { key, mimeType: "image/webp", size: data.length, width: info.width, height: info.height },
      select: { id: true, key: true },
    });
  } catch (error) {
    await deleteFile(key).catch(console.error);
    throw error;
  }
}

// Deletes photos that nothing on the site uses any more. A problem here is only logged:
// the change that made them unused is already saved.
export async function dropUnusedPhotos(ids: (number | null | undefined)[]) {
  for (const id of ids) {
    if (!id) continue;
    try {
      const photo = await db.image.findFirst({
        where: {
          id,
          stones: { none: {} },
          finishes: { none: {} },
          projectImages: { none: {} },
          contentBlocks: { none: {} },
        },
        select: { key: true },
      });
      if (!photo) continue;
      await db.image.delete({ where: { id } });
      await deleteFile(photo.key);
    } catch (error) {
      console.error("Unused photo not deleted:", error);
    }
  }
}
