// Translated texts are stored as { "en": "...", "ar": "..." }.
// English is always present and is used when a language has no text yet.
export function pickText(value: unknown, locale: string): string {
  const texts = (value ?? {}) as Record<string, string | undefined>;
  return texts[locale] || texts.en || "";
}
