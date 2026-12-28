import type { StoneType } from "@/lib/domain";

// The stone photos that came with the site, in public/img/stones. A photo uploaded in the
// dashboard (Stone.imageId) is used before these. A stone with neither shows the standard
// picture of its type (marble or granite).
const PHOTOS = new Set([
  "galala-beige",
  "sunny-menia",
  "silvia-menia",
  "red-aswan",
  "rosa-elnasr",
  "verdi-ghazal",
]);

export function getStoneImage(slug: string, type: StoneType): string {
  return PHOTOS.has(slug) ? `/img/stones/${slug}.jpg` : `/img/stones/placeholder-${type}.webp`;
}

export function hasStonePhoto(slug: string): boolean {
  return PHOTOS.has(slug);
}
