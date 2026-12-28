import type { StoneType } from "@/lib/domain";

// The stone photos that came with the site, in public/img/stones. A photo uploaded in the
// dashboard (Stone.imageId) is used before these. A stone with neither shows the standard
// picture of its type (marble or granite).
const PHOTOS: Record<string, string> = {
  "galala-beige": "galala-beige",
  "sunny-menia": "sunny-gold",
  "silvia-menia": "silvia-silver",
  "red-aswan": "aswan-red",
  "rosa-elnasr": "rosa-grey",
  "verdi-ghazal": "verde-ghazal",
};

export function getStoneImage(slug: string, type: StoneType): string {
  return `/img/stones/${PHOTOS[slug] ?? `placeholder-${type}`}.webp`;
}

export function hasStonePhoto(slug: string): boolean {
  return slug in PHOTOS;
}
