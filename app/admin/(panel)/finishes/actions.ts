"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { saveError } from "@/lib/admin/errors";
import {
  errorsOf,
  freeSlug,
  place,
  readText,
  readTexts,
  toSlug,
  translated,
  type FormState,
} from "@/lib/admin/forms";
import { moveTo } from "@/lib/admin/order";
import { requireAdmin } from "@/lib/admin/session";
import { refreshWebsite } from "@/lib/admin/website";
import { db } from "@/lib/db";
import { pickText } from "@/lib/translations";

const schema = z.object({ name: translated(80), place });

// Saves a changed finish, or adds a new one when there is no id.
export async function saveFinish(
  id: number | null,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = schema.safeParse({ name: readTexts(form, "name"), place: readText(form, "place") });
  if (!parsed.success) return { errors: errorsOf(parsed.error) };
  const { name } = parsed.data;

  try {
    const rows = await db.finish.findMany({
      orderBy: [{ position: "asc" }, { id: "asc" }],
      select: { id: true, slug: true, position: true },
    });
    const target = moveTo(rows, id, parsed.data.place);
    const data = { name, ...(target && { position: target.position }) };

    await db.$transaction([
      ...(target?.makeRoom
        ? [
            db.finish.updateMany({
              where: { position: { gte: target.position } },
              data: { position: { increment: 1 } },
            }),
          ]
        : []),
      id
        ? db.finish.update({ where: { id }, data })
        : // Visitors never see a finish's slug, so it is made here without asking.
          db.finish.create({
            data: {
              ...data,
              slug: freeSlug(
                toSlug(name.en ?? "") || "finish",
                rows.map((row) => row.slug),
              ),
            },
          }),
    ]);
  } catch (error) {
    return saveError(error);
  }

  refreshWebsite();
  redirect("/admin/finishes?done=saved");
}

export async function deleteFinish(id: number): Promise<FormState> {
  await requireAdmin();

  try {
    // A stone must keep at least one finish.
    const stones = await db.stone.findMany({
      where: { finishes: { some: { id }, every: { id } } },
      select: { name: true },
    });
    if (stones.length > 0) {
      const names = stones.map((stone) => pickText(stone.name, "en")).join(", ");
      return { message: `It is the only finish of: ${names}. Give them another finish first.` };
    }
    await db.finish.delete({ where: { id } });
  } catch (error) {
    return saveError(error);
  }

  refreshWebsite();
  redirect("/admin/finishes?done=deleted");
}
