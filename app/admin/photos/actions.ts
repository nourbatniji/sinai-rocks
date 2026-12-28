"use server";

import { orNull, saveError } from "@/lib/admin/errors";
import { errorsOf, optionalTranslated, readTexts, type FormState } from "@/lib/admin/forms";
import { dropUnusedPhotos } from "@/lib/admin/photos";
import { requireAdmin } from "@/lib/admin/session";
import { refreshWebsite } from "@/lib/admin/website";
import { db } from "@/lib/db";

// Everything about photos except uploading them (see upload/route.ts).

export async function removeStonePhoto(stoneId: number): Promise<FormState> {
  await requireAdmin();
  try {
    const stone = await db.stone.findUnique({ where: { id: stoneId }, select: { imageId: true } });
    await db.stone.update({ where: { id: stoneId }, data: { imageId: null } });
    await dropUnusedPhotos([stone?.imageId]);
  } catch (error) {
    return saveError(error);
  }
  refreshWebsite();
  return {};
}

export async function removeSitePhoto(key: string): Promise<FormState> {
  await requireAdmin();
  try {
    const block = await db.contentBlock.findUnique({ where: { key }, select: { imageId: true } });
    await db.contentBlock.update({ where: { key }, data: { imageId: null } });
    await dropUnusedPhotos([block?.imageId]);
  } catch (error) {
    return saveError(error);
  }
  refreshWebsite();
  return {};
}

export async function removeProjectPhoto(id: number): Promise<FormState> {
  await requireAdmin();
  try {
    const { imageId } = await db.projectImage.delete({ where: { id }, select: { imageId: true } });
    await dropUnusedPhotos([imageId]);
  } catch (error) {
    return saveError(error);
  }
  refreshWebsite();
  return {};
}

// Moves a project's photo one place earlier (-1) or later (1). The first one is the cover.
export async function moveProjectPhoto(id: number, step: -1 | 1) {
  await requireAdmin();

  const photo = await db.projectImage.findUnique({ where: { id }, select: { projectId: true } });
  if (!photo) return;
  const ids = (
    await db.projectImage.findMany({
      where: { projectId: photo.projectId },
      orderBy: [{ position: "asc" }, { id: "asc" }],
      select: { id: true },
    })
  ).map((row) => row.id);

  const from = ids.indexOf(id);
  const to = from + (step < 0 ? -1 : 1);
  if (to < 0 || to >= ids.length) return;
  [ids[from], ids[to]] = [ids[to], ids[from]];

  await db.$transaction(
    ids.map((photoId, position) =>
      db.projectImage.update({ where: { id: photoId }, data: { position } }),
    ),
  );
  refreshWebsite();
}

export async function saveCaption(
  id: number,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();

  const name = `caption-${id}`;
  const parsed = optionalTranslated(200).safeParse(readTexts(form, name));
  if (!parsed.success) {
    const errors = Object.entries(errorsOf(parsed.error));
    return { errors: Object.fromEntries(errors.map(([path, text]) => [`${name}.${path}`, text])) };
  }
  try {
    await db.projectImage.update({ where: { id }, data: { caption: orNull(parsed.data) } });
  } catch (error) {
    return saveError(error);
  }
  refreshWebsite();
  return { saved: true };
}
