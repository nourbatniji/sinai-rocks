import type { StoneType } from "@/lib/domain";

// TEMPORARY. Stone photos live in public/img/stones until they are uploaded to R2
// and linked in the database (Stone.imageId). Then this file is replaced by that link.
// Stones without a photo use the placeholder of their type (marble or granite).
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
