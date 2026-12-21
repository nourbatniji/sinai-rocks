import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ar", "es", "it", "fr", "ko", "ru"],
  defaultLocale: "en",
});
