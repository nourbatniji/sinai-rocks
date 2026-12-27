// Translated texts are stored as { "en": "...", "ar": "..." }.
// English is always present and is used when a language has no text yet.
export function pickText(value: unknown, locale: string): string {
  const texts = (value ?? {}) as Record<string, string | undefined>;
  return texts[locale] || texts.en || "";
}

type Messages = { [key: string]: string | Messages };

// The interface texts (locales/*/messages.json): English fills any text a language is missing.
export function withEnglishFallback(base: Messages, override: Messages): Messages {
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
