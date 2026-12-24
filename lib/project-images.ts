// TEMPORARY. Project photos live in public/img until they are uploaded to R2
// and linked in the database (ProjectImage). Then this file is replaced by that link.
const COVERS: Record<string, string> = {
  "courtyard-house": "/img/hero-courtyard.webp",
  "stone-pavilion": "/img/pavilion.webp",
};

export function getProjectCover(slug: string): string | null {
  return COVERS[slug] ?? null;
}

const GALLERIES: Record<string, string[]> = {
  "courtyard-house": ["/img/interior-hall.webp", "/img/stairs.webp"],
  "stone-pavilion": ["/img/hand.webp", "/img/story-blocks.webp"],
};

export function getProjectGallery(slug: string): string[] {
  return GALLERIES[slug] ?? [];
}
