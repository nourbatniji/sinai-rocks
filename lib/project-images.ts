// TEMPORARY. Project cover photos live in public/img until they are uploaded to R2
// and linked in the database (ProjectImage). Then this file is replaced by that link.
const COVERS: Record<string, string> = {
  "courtyard-house": "/img/hero-courtyard.webp",
  "stone-pavilion": "/img/pavilion.webp",
};

export function getProjectCover(slug: string): string | null {
  return COVERS[slug] ?? null;
}
