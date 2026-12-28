import "server-only";
import { addPhoto, dropUnusedPhotos, PhotoError } from "@/lib/admin/photos";
import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";
import { findSitePhoto } from "@/lib/site-photos";

// Where an uploaded photo goes: a stone, the end of a project's photos, or a page of the website.
export type PhotoTarget =
  | { kind: "stone"; id: number }
  | { kind: "project"; id: number }
  | { kind: "site"; key: string };

const GONE = "This item no longer exists. It may have been deleted in another tab.";

export async function savePhoto(target: PhotoTarget, input: ArrayBuffer) {
  await requireAdmin();

  if (target.kind === "stone") {
    const stone = await db.stone.findUnique({
      where: { id: target.id },
      select: { slug: true, imageId: true },
    });
    if (!stone) throw new PhotoError(GONE);

    const photo = await addPhoto(input, `stone-${stone.slug}`);
    await db.stone.update({ where: { id: target.id }, data: { imageId: photo.id } });
    await dropUnusedPhotos([stone.imageId]);
    return;
  }

  if (target.kind === "project") {
    const project = await db.project.findUnique({
      where: { id: target.id },
      select: {
        slug: true,
        gallery: { orderBy: { position: "desc" }, take: 1, select: { position: true } },
      },
    });
    if (!project) throw new PhotoError(GONE);

    const photo = await addPhoto(input, `project-${project.slug}`);
    await db.projectImage.create({
      data: {
        projectId: target.id,
        imageId: photo.id,
        position: (project.gallery[0]?.position ?? -1) + 1,
      },
    });
    return;
  }

  const { key } = target;
  if (!findSitePhoto(key)) throw new PhotoError(GONE);

  const old = await db.contentBlock.findUnique({ where: { key }, select: { imageId: true } });
  const photo = await addPhoto(input, `page-${key.replace(/[^a-z0-9]+/g, "-")}`);
  await db.contentBlock.upsert({
    where: { key },
    create: { key, imageId: photo.id },
    update: { imageId: photo.id },
  });
  await dropUnusedPhotos([old?.imageId]);
}
