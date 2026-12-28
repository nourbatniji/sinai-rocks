import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

// There is one administrator, so a session is only a signed "logged in until" date
// in a cookie. It cannot be changed or made up without ADMIN_SESSION_SECRET.
// Changing the password or the secret in .env logs every browser out.

const COOKIE = "sinai_admin";
const SESSION_DAYS = 7;

// The two secrets that "npm run admin:password" writes to .env, or null when they are missing.
export function getAdminSecrets() {
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;
  return passwordHash && sessionSecret ? { passwordHash, sessionSecret } : null;
}

function sign(value: string) {
  const secrets = getAdminSecrets();
  if (!secrets) return null;
  return createHmac("sha256", `${secrets.sessionSecret}:${secrets.passwordHash}`)
    .update(value)
    .digest("hex");
}

export async function startSession() {
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  const until = String(Date.now() + maxAge * 1000);
  const host = (await headers()).get("host") ?? "";

  (await cookies()).set(COOKIE, `${until}.${sign(until)}`, {
    httpOnly: true, // scripts in the page cannot read it
    // Only sent over https. Safari refuses such a cookie on http://localhost.
    secure: process.env.NODE_ENV === "production" && !/^localhost(:\d+)?$/.test(host),
    sameSite: "lax",
    path: "/admin",
    maxAge,
  });
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export const isAdmin = cache(async (): Promise<boolean> => {
  const [until, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!until || !signature || !(Number(until) > Date.now())) return false;

  const expected = sign(until);
  if (!expected || expected.length !== signature.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
});

// Every function that reads or changes data for the dashboard starts with this.
// Checking only in a page or layout is not enough: a Server Action can be called directly.
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
