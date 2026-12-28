import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import proxy from "@/proxy";
import { LINK_COOKIE, linkCookieFor } from "./secret-link";

const KEY = "a-long-secret-key";
const open = (path: string, cookie?: string) =>
  proxy(
    new NextRequest(`https://example.com${path}`, {
      headers: cookie ? { cookie: `${LINK_COOKIE}=${cookie}` } : {},
    }),
  );
const isHidden = (response: Response) =>
  Boolean(response.headers.get("location")?.includes("/en/admin"));

beforeEach(() => vi.stubEnv("ADMIN_LINK_KEY", KEY));
afterEach(() => vi.unstubAllEnvs());

test("without the private link every admin address looks like it does not exist", () => {
  const paths = ["/admin", "/admin/login", "/admin/requests/export", "/admin?key=wrong", "/admin?key="];
  for (const path of paths) {
    expect(isHidden(open(path)), path).toBe(true);
  }
  expect(isHidden(open("/admin/login", "wrong"))).toBe(true);
  expect(isHidden(open("/admin/login", linkCookieFor("an older key")))).toBe(true);
});

test("the private link marks the browser and removes the key from the address", () => {
  const response = open(`/admin?key=${KEY}`);
  expect(response.headers.get("location")).toBe("https://example.com/admin");
  const cookie = response.cookies.get(LINK_COOKIE);
  expect(cookie).toMatchObject({ httpOnly: true, secure: true, path: "/admin" });
  expect(cookie?.value).not.toContain(KEY);
  expect(open("/admin/login", cookie?.value).headers.get("x-middleware-next")).toBe("1");
});

test("without a key in the settings the dashboard opens as usual", () => {
  vi.stubEnv("ADMIN_LINK_KEY", "");
  expect(open("/admin/login").headers.get("x-middleware-next")).toBe("1");
});
