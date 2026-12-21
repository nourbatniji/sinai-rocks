import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Only job of this file: send visitors to the right language path (/en, /ar ...).
export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next.js internals and files with an extension (images, fonts, css).
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
