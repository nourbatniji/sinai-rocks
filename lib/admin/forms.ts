import { z } from "zod";
import { routing } from "@/i18n/routing";
import type { Translated } from "@/lib/domain";

// Reading and checking what a dashboard form sends.

// What a form's action answers when it could not save. After a save it moves to another page.
export type FormState = {
  message?: string; // about the whole form
  errors?: Record<string, string>; // field name -> what to correct
  saved?: boolean; // saved, and the form stays open
};

export type FormAction = (state: FormState, form: FormData) => Promise<FormState>;

// A text in some of the site's languages. English is always there.
export type Texts = Partial<Translated>;

export const readText = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
};

// The fields "name.en", "name.ar" ... as one object.
export const readTexts = (form: FormData, name: string) =>
  Object.fromEntries(
    routing.locales.map((locale) => [locale, readText(form, `${name}.${locale}`)]),
  );

// The repeated rows "name.0.en", "name.1.en" ... "name.count" says how many there are.
const MAX_ROWS = 30;
export const readRows = (form: FormData, name: string) =>
  Array.from({ length: Math.min(Number(readText(form, `${name}.count`)) || 0, MAX_ROWS) }, (_, i) =>
    readTexts(form, `${name}.${i}`),
  );

export const text = (max: number) =>
  z.string().trim().max(max, `Use ${max} characters at most.`);

const texts = (max: number) =>
  z
    .record(z.enum(routing.locales), text(max))
    .transform(
      (all) => Object.fromEntries(Object.entries(all).filter(([, value]) => value)) as Texts,
    );

export const translated = (max: number) =>
  texts(max).refine((all) => all.en, { path: ["en"], message: "Write the English text." });

// Left empty in every language it becomes null.
export const optionalTranslated = (max: number) =>
  texts(max)
    .refine((all) => all.en || Object.keys(all).length === 0, {
      path: ["en"],
      message: "Write the English text too. It is shown where a language has no text.",
    })
    .transform((all) => (all.en ? all : null));

// "Sunny Ménia (light)" -> "sunny-menia-light"
export const toSlug = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// The same slug, with a number when it is already taken: "honed", "honed-2", "honed-3" ...
export function freeSlug(slug: string, taken: string[]): string {
  if (!taken.includes(slug)) return slug;
  let number = 2;
  while (taken.includes(`${slug}-${number}`)) number++;
  return `${slug}-${number}`;
}

// The address of a new item: what was typed, or made from its English name.
export function readSlug(form: FormData, englishName: string): { slug: string } | { error: string } {
  const slug = toSlug(readText(form, "slug") || englishName).slice(0, 80).replace(/-+$/, "");
  return slug
    ? { slug }
    : { error: "Write an address with English letters or numbers, such as galala-beige." };
}

// The place in a list, counted from 1. Empty or too large means the end.
export const place = z
  .string()
  .trim()
  .regex(/^\d{0,4}$/, "Write a number, such as 1.")
  .transform((value) => Number(value) || Number.MAX_SAFE_INTEGER);

export function errorsOf(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[issue.path.join(".")] ??= issue.message;
  return errors;
}

// The id in an address such as /admin/stones/12, or null when it cannot be one.
export function toId(value: string): number | null {
  return /^[1-9]\d{0,8}$/.test(value) ? Number(value) : null;
}
