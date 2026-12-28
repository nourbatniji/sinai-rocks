import "server-only";
import type { Texts } from "@/lib/admin/forms";
import { PHOTO, type Photo } from "@/lib/admin/photos";
import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";

// The saved texts with these keys.
export async function getContentTexts(keys: string[]): Promise<Record<string, Texts>> {
  await requireAdmin();

  const rows = await db.contentBlock.findMany({
    where: { key: { in: keys } },
    select: { key: true, text: true },
  });
  return Object.fromEntries(rows.map(({ key, text }) => [key, (text ?? {}) as Texts]));
}

// The photos uploaded for the website's own pages, by key (see lib/site-photos.ts).
export async function getUploadedSitePhotos(): Promise<Record<string, Photo | undefined>> {
  await requireAdmin();

  const rows = await db.contentBlock.findMany({
    where: { imageId: { not: null } },
    select: { key: true, image: PHOTO },
  });
  return Object.fromEntries(rows.map(({ key, image }) => [key, image ?? undefined]));
}
