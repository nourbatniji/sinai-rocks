"use server";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { routing } from "@/i18n/routing";
import {
  CHECKED_FIELDS,
  COUNTRIES,
  FORMATS,
  UNITS,
  toPhone,
  toQuantity,
  type ContactField,
} from "@/lib/contact/fields";
import { notifyTeam } from "@/lib/contact/notify";
import { db } from "@/lib/db";
import { pickText } from "@/lib/translations";

export type ContactResult =
  | { status: "sent" }
  | { status: "invalid"; fields: ContactField[] }
  | { status: "limit" }
  | { status: "failed" };

// The most requests one visitor may send in an hour.
const HOURLY_LIMIT = 5;

const optionalText = (max: number) =>
  z.string().trim().max(max).transform((value) => value || null);

const schema = z.object({
  locale: z.enum(routing.locales),
  stones: z.array(z.string().max(100)).max(100),
  samples: z.boolean(),
  catalog: z.boolean(),
  format: z.enum(FORMATS).or(z.literal("")).transform((value) => value || null),
  finish: optionalText(100),
  quantity: z
    .string()
    .trim()
    .max(30)
    .transform((value) => (value ? toQuantity(value) : null))
    .pipe(z.number().positive().nullable()),
  unit: z.enum(UNITS),
  destination: optionalText(200),
  neededBy: optionalText(100),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().max(200).pipe(z.email()),
  phone: z.string().trim().max(30),
  phoneCode: z.enum(COUNTRIES),
  company: optionalText(160),
  country: z.enum(COUNTRIES),
  notes: optionalText(3000),
});

// The visitor's address is never stored, only a keyed hash used to count recent requests.
async function hashVisitorIp() {
  const list = await headers();
  const ip = list.get("x-forwarded-for")?.split(",")[0]?.trim() || list.get("x-real-ip");
  const key = process.env.IP_HASH_SALT || process.env.DATABASE_URL;
  return ip && key ? createHmac("sha256", key).update(ip).digest("hex") : null;
}

// Saves a request from the contact form. Anyone can call this, so nothing from the browser is trusted.
export async function sendContactRequest(input: unknown): Promise<ContactResult> {
  // A bot filled in the hidden field: answer "sent" and keep nothing.
  if ((input as { website?: unknown } | null)?.website) return { status: "sent" };

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const checked: readonly string[] = CHECKED_FIELDS;
    const fields = parsed.error.issues
      .map((issue) => String(issue.path[0]))
      .filter((field) => checked.includes(field)) as ContactField[];
    return fields.length ? { status: "invalid", fields } : { status: "failed" };
  }
  const { stones: slugs, finish, phone, phoneCode, unit, ...request } = parsed.data;

  // The number is saved with its country code, ready to dial.
  const fullPhone = phone ? toPhone(phone, phoneCode) : null;
  if (phone && !fullPhone) return { status: "invalid", fields: ["phone"] };

  let id: number;
  try {
    const ipHash = await hashVisitorIp();
    if (ipHash) {
      const anHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recent = await db.request.count({
        where: { ipHash, createdAt: { gte: anHourAgo } },
      });
      if (recent >= HOURLY_LIMIT) return { status: "limit" };
    }

    // Stone names are copied into the request (in English), so it stays readable later.
    const [stones, chosenFinish] = await Promise.all([
      db.stone.findMany({
        where: { status: "PUBLISHED", slug: { in: slugs } },
        orderBy: { position: "asc" },
        select: { slug: true, name: true },
      }),
      finish ? db.finish.findUnique({ where: { slug: finish }, select: { slug: true } }) : null,
    ]);

    const saved = await db.request.create({
      data: {
        ...request,
        phone: fullPhone,
        unit: request.quantity === null ? null : unit,
        finish: chosenFinish?.slug ?? null,
        stones: stones.map(({ slug, name }) => ({ slug, name: pickText(name, "en") })),
        ipHash,
      },
      select: { id: true },
    });
    id = saved.id;
  } catch (error) {
    console.error("Contact request not saved:", error);
    return { status: "failed" };
  }

  // The request is saved, so the visitor's part is done even if this email fails.
  await notifyTeam(id);
  return { status: "sent" };
}
