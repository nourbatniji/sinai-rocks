import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { isSame, LINK_COOKIE, LINK_DAYS, linkCookieFor } from "./lib/admin/secret-link";

// Sends visitors to the right language path (/en, /ar ...).
const toLanguage = createMiddleware(routing);

// Hides the dashboard from browsers that never opened its private link (lib/admin/secret-link.ts).
function guardAdmin(request: NextRequest) {
  const key = process.env.ADMIN_LINK_KEY;
  if (!key) return NextResponse.next();

  if (isSame(request.nextUrl.searchParams.get("key"), key)) {
    // Open /admin again without the key, so it does not stay in the address bar.
    const response = NextResponse.redirect(new URL("/admin", request.url));
    response.cookies.set(LINK_COOKIE, linkCookieFor(key), {
      httpOnly: true,
      secure: request.nextUrl.protocol === "https:",
      sameSite: "lax",
      path: "/admin",
      maxAge: LINK_DAYS * 24 * 60 * 60,
    });
    return response;
  }

  if (isSame(request.cookies.get(LINK_COOKIE)?.value, linkCookieFor(key))) return NextResponse.next();

  // The same answer as for any address that does not exist: /en/admin, which is a 404.
  return toLanguage(request);
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return guardAdmin(request);
  return toLanguage(request);
}

export const config = {
  matcher: [
    // Skip API routes, Next.js internals and files with an extension (images, fonts, css).
    "/((?!api|admin|trpc|_next|_vercel|.*\\..*).*)",
    // Every dashboard address, the ones with a dot included.
    "/admin/:path*",
  ],
};
