import { routing } from "./routing";

type Locale = (typeof routing.locales)[number];

// Each language is written in its own name, so visitors can always find theirs.
export const languageNames: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
  es: "Español",
  it: "Italiano",
  fr: "Français",
  ko: "한국어",
  ru: "Русский",
};
