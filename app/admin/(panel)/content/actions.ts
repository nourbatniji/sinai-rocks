"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { CONTENT_GROUPS, isTranslated, type ContentField } from "@/lib/admin/content-groups";
import { saveError } from "@/lib/admin/errors";
import {
  errorsOf,
  readText,
  readTexts,
  text,
  translated,
  type FormState,
} from "@/lib/admin/forms";
import { requireAdmin } from "@/lib/admin/session";
import { refreshWebsite } from "@/lib/admin/website";
import { db } from "@/lib/db";

// One value for all languages is saved as English, which every language falls back to.
const single = (check: z.ZodType<string, string>) => check.transform((value) => ({ en: value }));

const CHECKS = {
  texts: translated(200),
  "long-texts": translated(1000),
  email: single(z.string().trim().pipe(z.email("Write an email address."))),
  phone: single(
    text(30).regex(
      /^\+(?:[\s()-]*\d){8,15}$/,
      "Write the full number with its country code, such as +20 111 333 4849.",
    ),
  ),
  year: single(text(4).regex(/^(19|20)\d{2}$/, "Write a year with 4 digits, such as 2021.")),
  number: single(text(4).regex(/^\d{1,4}$/, "Write a number.")),
};

export async function saveContent(
  slug: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  await requireAdmin();

  const group = CONTENT_GROUPS.find((item) => item.slug === slug);
  if (!group) return { message: "This page of texts does not exist." };

  const errors: Record<string, string> = {};
  const texts: { key: string; text: object }[] = [];
  for (const field of group.fields) {
    const parsed = checkField(field, form);
    if (parsed.success) texts.push({ key: field.key, text: parsed.data });
    else {
      for (const [path, message] of Object.entries(errorsOf(parsed.error))) {
        errors[path ? `${field.key}.${path}` : field.key] = message;
      }
    }
  }
  if (Object.keys(errors).length > 0) return { errors };

  try {
    await db.$transaction(
      texts.map(({ key, text: value }) =>
        db.contentBlock.upsert({
          where: { key },
          create: { key, text: value },
          update: { text: value },
        }),
      ),
    );
  } catch (error) {
    return saveError(error);
  }

  refreshWebsite();
  redirect("/admin/content?done=saved");
}

function checkField(field: ContentField, form: FormData) {
  return isTranslated(field)
    ? CHECKS[field.kind as "texts"].safeParse(readTexts(form, field.key))
    : CHECKS[field.kind as "email"].safeParse(readText(form, field.key));
}
