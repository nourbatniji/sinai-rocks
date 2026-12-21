import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";
import en from "../locales/en/messages.json";

type Messages = { [key: string]: string | Messages };

// English fills any text that is missing in another language.
function withEnglishFallback(base: Messages, override: Messages): Messages {
  const result: Messages = { ...base };
  for (const key of Object.keys(override)) {
    const a = base[key];
    const b = override[key];
    result[key] =
      typeof a === "object" && typeof b === "object"
        ? withEnglishFallback(a, b)
        : b;
  }
  return result;
}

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
