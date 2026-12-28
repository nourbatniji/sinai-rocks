import { languageNames } from "@/i18n/languages";
import type { Locale } from "@/lib/domain";
import { UNIT_LABELS } from "@/lib/quote/fields";
import en from "@/locales/en/messages.json";

// The codes saved with a quote request, in words.

const lookUp = (labels: Record<string, string>, code: string | null) =>
  code ? (labels[code] ?? code) : "";

export const formatName = (code: string | null) => lookUp(en.StonePage.formats, code);

export const unitName = (code: string | null) => lookUp(UNIT_LABELS, code);

export const languageName = (code: string) => languageNames[code as Locale] ?? code;

const countries = new Intl.DisplayNames("en", { type: "region" });
export const countryName = (code: string) =>
  /^[a-z]{2}$/.test(code) ? (countries.of(code.toUpperCase()) ?? code) : "Other";

const dates = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Cairo",
});
export const dateText = (date: Date) => dates.format(date);
