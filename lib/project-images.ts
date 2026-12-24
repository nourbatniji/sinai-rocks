// TEMPORARY. Project photos live in public/img until they are uploaded to R2
// and linked in the database (ProjectImage). Then this file is replaced by that link.
const COVERS: Record<string, string> = {
  "courtyard-house": "/img/hero-courtyard.webp",
  "stone-pavilion": "/img/pavilion.webp",
};

export function getProjectCover(slug: string): string | null {
  return COVERS[slug] ?? null;
}

type Figure = { src: string; caption: { en: string; ar: string; fr: string } };

const GALLERIES: Record<string, Figure[]> = {
  "courtyard-house": [
    {
      src: "/img/interior-hall.webp",
      caption: {
        en: "Honed Galala Beige in the entrance hall",
        ar: "جلالة بيج مطفي في صالة المدخل",
        fr: "Galala Beige adouci dans le hall d’entrée",
      },
    },
    {
      src: "/img/stairs.webp",
      caption: {
        en: "Brushed stone treads and matching risers",
        ar: "درجات بتشطيب مُفرّش وقوائم مطابقة",
        fr: "Marches en pierre brossée et contremarches assorties",
      },
    },
  ],
  "stone-pavilion": [
    {
      src: "/img/hand.webp",
      caption: {
        en: "Selecting slabs for the curved wall",
        ar: "اختيار الألواح للجدار المنحني",
        fr: "Sélection des dalles pour le mur courbe",
      },
    },
    {
      src: "/img/story-blocks.webp",
      caption: {
        en: "Blocks reserved for the project",
        ar: "كتل محجوزة للمشروع",
        fr: "Blocs réservés pour le projet",
      },
    },
  ],
};

export function getProjectFigures(slug: string): Figure[] {
  return GALLERIES[slug] ?? [];
}

export function getProjectGallery(slug: string): string[] {
  return getProjectFigures(slug).map((figure) => figure.src);
}
