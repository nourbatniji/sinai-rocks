import "server-only";
import { Prisma } from "@/lib/generated/prisma/client";
import type { FormState } from "@/lib/admin/forms";

const hasCode = (error: unknown, code: string) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

// Turns a failed save into a message for the form. The details only go to the server's log.
export function saveError(error: unknown): FormState {
  if (hasCode(error, "P2002")) {
    return { errors: { slug: "This address is already used. Write another one." } };
  }
  if (hasCode(error, "P2025")) {
    return { message: "This item no longer exists. It may have been deleted in another tab." };
  }
  console.error("Dashboard change not saved:", error);
  return { message: "It was not saved. Check your connection and try again." };
}

// An empty translated text is kept as "no value".
export const orNull = (value: object | null) => value ?? Prisma.DbNull;
