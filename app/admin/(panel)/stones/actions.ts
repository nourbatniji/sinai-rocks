"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { orNull, saveError } from "@/lib/admin/errors";
import {
  errorsOf,
  optionalTranslated,
  place,
  readRows,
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
import { STONE_TYPES } from "@/lib/domain";

const schema = z
  .object({
    name: translated(80),
    type: z.enum(STONE_TYPES),
    description: optionalTranslated(1000),
    finishes: z.array(z.coerce.number().int().positive()).min(1, "Choose at least one finish."),
    finishNote: optionalTranslated(200),
    combos: z.array(optionalTranslated(100)),
    status: z.enum(["DRAFT", "PUBLISHED"]),
    featuredRank: z.enum(["", "1", "2", "3"]).transform((rank) => Number(rank) || null),
    place,
  })
  .refine((stone) => stone.status === "PUBLISHED" || !stone.featuredRank, {
    path: ["featuredRank"],
    message: "A hidden stone cannot be on the home page. Publish it, or choose “Not on the home page”.",
  });

// Saves a changed stone, or adds a new one when there is no id.
export async function saveStone(
  id: number | null,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = schema.safeParse({
    name: readTexts(form, "name"),
    type: readText(form, "type"),
    description: readTexts(form, "description"),
    finishes: form.getAll("finishes"),
    finishNote: readTexts(form, "finishNote"),
    combos: readRows(form, "combos"),
    status: readText(form, "status"),
    featuredRank: readText(form, "featuredRank"),
    place: readText(form, "place"),
  });
  if (!parsed.success) return { errors: errorsOf(parsed.error) };
  const { place: wantedPlace, featuredRank, finishes, description, finishNote, ...stone } = parsed.data;

  const address = readSlug(form, stone.name.en ?? "");
  if (!id && "error" in address) return { errors: { slug: address.error } };

  let newId: number | null = null;
  try {
    const [rows, known] = await Promise.all([
      db.stone.findMany({
        orderBy: [{ position: "asc" }, { id: "asc" }],
        select: { id: true, position: true, featuredRank: true },
      }),
      db.finish.findMany({ where: { id: { in: finishes } }, select: { id: true } }),
    ]);
    if (known.length === 0) return { errors: { finishes: "Choose at least one finish." } };

    const target = moveTo(rows, id, wantedPlace);
    const combos = stone.combos.filter((combo) => combo !== null);
    const data = {
      name: stone.name,
      type: stone.type,
      status: stone.status,
      description: orNull(description),
      finishNote: orNull(finishNote),
      finishCombos: orNull(combos.length > 0 ? combos : null),
      featuredRank,
      ...(target && { position: target.position }),
    };

    // Each home page place holds one stone: the one that had it takes this stone's old place.
    const oldRank = rows.find((row) => row.id === id)?.featuredRank ?? null;
    const holder = featuredRank
      ? rows.find((row) => row.featuredRank === featuredRank && row.id !== id)
      : undefined;

    const results = await db.$transaction([
      ...(target?.makeRoom
        ? [
            db.stone.updateMany({
              where: { position: { gte: target.position } },
              data: { position: { increment: 1 } },
            }),
          ]
        : []),
      ...(holder
        ? [db.stone.update({ where: { id: holder.id }, data: { featuredRank: oldRank } })]
        : []),
      id
        ? db.stone.update({ where: { id }, data: { ...data, finishes: { set: known } } })
        : db.stone.create({
            data: {
              ...data,
              slug: "slug" in address ? address.slug : "",
              finishes: { connect: known },
            },
          }),
    ]);
    if (!id) newId = (results.at(-1) as { id: number }).id;
  } catch (error) {
    return saveError(error);
  }

  refreshWebsite();
  redirect(newId ? `/admin/stones/${newId}?done=created` : "/admin/stones?done=saved");
}

export async function deleteStone(id: number): Promise<FormState> {
  await requireAdmin();

  try {
    const { imageId } = await db.stone.delete({ where: { id }, select: { imageId: true } });
    await dropUnusedPhotos([imageId]);
  } catch (error) {
    return saveError(error);
  }

  refreshWebsite();
  redirect("/admin/stones?done=deleted");
}
