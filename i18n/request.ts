import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { withEnglishFallback } from "@/lib/translations";
import en from "../locales/en/messages.json";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  const messages =
    locale === "en"
      ? en
      : withEnglishFallback(
          en,
          (await import(`../locales/${locale}/messages.json`)).default,
        );

  return { locale, messages };
});
