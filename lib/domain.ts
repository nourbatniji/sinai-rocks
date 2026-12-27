import { routing } from "@/i18n/routing";

// The words the whole site shares: its languages and its kinds of stone.

export type Locale = (typeof routing.locales)[number];

// A text written in every language of the site.
export type Translated = Record<Locale, string>;

export const STONE_TYPES = ["marble", "granite"] as const;
export type StoneType = (typeof STONE_TYPES)[number];

// The database keeps the type as plain text; anything unknown counts as marble.
export const toStoneType = (type: string): StoneType => (type === "granite" ? "granite" : "marble");
