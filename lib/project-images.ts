import type { Translated } from "@/lib/domain";
import { PHOTO_KEY, photoUrl } from "@/lib/photos";
import { pickText } from "@/lib/translations";

// The photos that came with the site, in public/img. A project shows them until photos are
// uploaded for it in the dashboard (ProjectImage); then only the uploaded ones show.
const COVERS: Record<string, string> = {
  "courtyard-house": "/img/projects/courtyard-house-cover.jpg",
  "stone-pavilion": "/img/projects/stone-pavilion-cover.jpg",
};

// The cover again, cut for the project cards.
const CARDS: Record<string, string> = {
  "courtyard-house": "/img/projects/courtyard-house-card.jpg",
  "stone-pavilion": "/img/projects/stone-pavilion-card.jpg",
};

// "In use" on the page of the project's stone. Without one, the first gallery photo shows there.
const IN_USE: Record<string, string> = {
  "courtyard-house": "/img/projects/courtyard-house-in-use.jpg",
};

type Figure = { src: string; caption: Translated };

const GALLERIES: Record<string, Figure[]> = {
  "courtyard-house": [
    {
      src: "/img/projects/courtyard-house-entrance.jpg",
      caption: {
        en: "Honed Galala Beige in the entrance hall",
        ar: "جلالة بيج مطفي في صالة المدخل",
        fr: "Galala Beige adouci dans le hall d’entrée",
        es: "Galala Beige apomazado en el vestíbulo de entrada",
        it: "Galala Beige levigato nell’ingresso",
        ru: "Шлифованный Galala Beige в холле",
        ko: "현관 홀의 혼드 마감 Galala Beige",
      },
    },
    {
      src: "/img/projects/courtyard-house-stairs.jpg",
      caption: {
        en: "Brushed stone treads and matching risers",
        ar: "درجات بتشطيب مُفرّش وقوائم مطابقة",
        fr: "Marches en pierre brossée et contremarches assorties",
        es: "Peldaños de piedra cepillada con contrahuellas a juego",
        it: "Pedate in pietra spazzolata con alzate coordinate",
        ru: "Ступени из брашированного камня и подступенки в тон",
        ko: "브러시 마감 디딤판과 같은 석재의 챌판",
      },
    },
  ],
  "stone-pavilion": [
    {
      src: "/img/projects/stone-pavilion-interior.jpg",
      caption: {
        en: "The curved gallery inside the pavilion",
        ar: "الممر المنحني داخل الجناح",
        fr: "La galerie courbe à l’intérieur du pavillon",
        es: "La galería curva en el interior del pabellón",
        it: "La galleria curva all’interno del padiglione",
        ru: "Изогнутая галерея внутри павильона",
        ko: "파빌리온 내부의 곡선형 회랑",
      },
    },
    {
      src: "/img/projects/stone-pavilion-detail.jpg",
      caption: {
        en: "Stone panels and their joints, up close",
        ar: "ألواح الحجر والفواصل بينها عن قرب",
        fr: "Les panneaux de pierre et leurs joints, vus de près",
        es: "Los paneles de piedra y sus juntas, de cerca",
        it: "I pannelli in pietra e i loro giunti, da vicino",
        ru: "Каменные панели и швы между ними крупным планом",
        ko: "가까이에서 본 석재 패널과 줄눈",
      },
    },
  ],
};

// The uploaded photos to load with a project. The first one is the cover.
export const PROJECT_GALLERY = {
  orderBy: { position: "asc" },
  select: { caption: true, image: PHOTO_KEY },
} as const;

type Gallery = { caption: unknown; image: { key: string } }[];

export function getProjectPhotos(slug: string, gallery: Gallery, locale: string) {
  if (gallery.length > 0) {
    const [first, ...others] = gallery;
    const cover = photoUrl(first.image.key);
    return {
      cover,
      card: cover,
      inUse: others.length > 0 ? photoUrl(others[0].image.key) : null,
      figures: others.map(({ image, caption }) => ({
        src: photoUrl(image.key),
        caption: pickText(caption, locale),
      })),
    };
  }
  const figures = GALLERIES[slug] ?? [];
  return {
    cover: COVERS[slug] ?? null,
    card: CARDS[slug] ?? COVERS[slug] ?? null,
    inUse: IN_USE[slug] ?? figures[0]?.src ?? null,
    figures: figures.map(({ src, caption }) => ({ src, caption: pickText(caption, locale) })),
  };
}
