"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { orNull, saveError } from "@/lib/admin/errors";
import {
  errorsOf,
  optionalTranslated,
  place,
  readSlug,
  readText,
  readTexts,
  translated,
  type FormState,
} from "@/lib/admin/forms";
import { moveTo } from "@/lib/admin/order";
import { dropUnusedPhotos } from "@/lib/admin/photos";
import { requireAdmin } from "@/lib/admin/session";
import { refreshWebsite } from "@/lib/admin/website";
import { db } from "@/lib/db";

const schema = z.object({
  title: translated(120),
  location: optionalTranslated(120),
  sector: optionalTranslated(120),
  quantity: optionalTranslated(160),
  description: optionalTranslated(300),
  year: z
    .string()
    .trim()
    .regex(/^((19|20)\d{2})?$/, "Write a year with 4 digits, such as 2025.")
    .transform((year) => Number(year) || null),
  stoneId: z
    .string()
    .regex(/^\d{0,9}$/)
    .transform((id) => Number(id) || null),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  place,
});

// Saves a changed project, or adds a new one when there is no id.
export async function saveProject(
  id: number | null,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = schema.safeParse({
    title: readTexts(form, "title"),
    location: readTexts(form, "location"),
    sector: readTexts(form, "sector"),
    quantity: readTexts(form, "quantity"),
    description: readTexts(form, "description"),
    year: readText(form, "year"),
    stoneId: readText(form, "stoneId"),
    status: readText(form, "status"),
    place: readText(form, "place"),
  });
  if (!parsed.success) return { errors: errorsOf(parsed.error) };
  const project = parsed.data;

  const address = readSlug(form, project.title.en ?? "");
  if (!id && "error" in address) return { errors: { slug: address.error } };

  let newId: number | null = null;
  try {
    const [rows, stone] = await Promise.all([
      db.project.findMany({
        orderBy: [{ position: "asc" }, { id: "asc" }],
        select: { id: true, position: true },
      }),
      project.stoneId
        ? db.stone.findUnique({ where: { id: project.stoneId }, select: { id: true } })
        : null,
    ]);
    if (project.stoneId && !stone) {
      return { errors: { stoneId: "This stone was deleted. Choose another one." } };
    }

    const target = moveTo(rows, id, project.place);
    const data = {
      title: project.title,
      location: orNull(project.location),
      sector: orNull(project.sector),
      quantity: orNull(project.quantity),
      description: orNull(project.description),
      year: project.year,
      stoneId: project.stoneId,
      status: project.status,
      ...(target && { position: target.position }),
    };

    const results = await db.$transaction([
      ...(target?.makeRoom
        ? [
            db.project.updateMany({
              where: { position: { gte: target.position } },
              data: { position: { increment: 1 } },
            }),
          ]
        : []),
      id
        ? db.project.update({ where: { id }, data })
        : db.project.create({ data: { ...data, slug: "slug" in address ? address.slug : "" } }),
    ]);
    if (!id) newId = (results.at(-1) as { id: number }).id;
  } catch (error) {
    return saveError(error);
  }

  refreshWebsite();
  redirect(newId ? `/admin/projects/${newId}?done=created` : "/admin/projects?done=saved");
}

export async function deleteProject(id: number): Promise<FormState> {
  await requireAdmin();

  try {
    const photos = await db.projectImage.findMany({
      where: { projectId: id },
      select: { imageId: true },
    });
    await db.project.delete({ where: { id } });
    await dropUnusedPhotos(photos.map((photo) => photo.imageId));
  } catch (error) {
    return saveError(error);
  }

  refreshWebsite();
  redirect("/admin/projects?done=deleted");
}
