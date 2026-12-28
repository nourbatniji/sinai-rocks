import { createHash, timingSafeEqual } from "node:crypto";

// The dashboard's private link: /admin?key=ADMIN_LINK_KEY. Opening it once marks the browser with
// a cookie. For every other browser proxy.ts answers as if /admin did not exist.
// This only hides the login page. The password and requireAdmin() are what protect the data.

export const LINK_COOKIE = "sinai_admin_link";
export const LINK_DAYS = 365;

const fingerprint = (text: string) => createHash("sha256").update(text).digest();

// The cookie holds this fingerprint, not the key. A new key makes the old cookies useless.
export const linkCookieFor = (key: string) => fingerprint(key).toString("hex");

// Compares in constant time, so the answer's speed gives nothing away.
export function isSame(given: string | null | undefined, expected: string): boolean {
  return Boolean(given) && timingSafeEqual(fingerprint(given ?? ""), fingerprint(expected));
}
