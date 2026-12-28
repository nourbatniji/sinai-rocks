"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { countWrong, forgetWrong, mustWait } from "@/lib/admin/attempts";
import { readText, type FormState } from "@/lib/admin/forms";
import { isPassword } from "@/lib/admin/password";
import { endSession, getAdminSecrets, startSession } from "@/lib/admin/session";

async function getVisitor() {
  const list = await headers();
  return list.get("x-forwarded-for")?.split(",")[0]?.trim() || list.get("x-real-ip") || "unknown";
}

export async function logIn(_state: FormState, form: FormData): Promise<FormState> {
  const secrets = getAdminSecrets();
  if (!secrets) {
    return { message: 'No password is set yet. Run "npm run admin:password", then restart the site.' };
  }

  const visitor = await getVisitor();
  if (mustWait(visitor)) return { message: "Too many wrong passwords. Try again in 15 minutes." };

  const password = readText(form, "password").slice(0, 500);
  if (!(await isPassword(password, secrets.passwordHash))) {
    countWrong(visitor);
    return { errors: { password: "Wrong password." } };
  }

  forgetWrong(visitor);
  await startSession();
  redirect("/admin");
}

export async function logOut() {
  await endSession();
  redirect("/admin/login");
}
