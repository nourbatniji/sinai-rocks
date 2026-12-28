import type { Translated } from "@/lib/domain";
import { PHOTO_KEY, photoUrl } from "@/lib/photos";
import { pickText } from "@/lib/translations";

// The photos that came with the site, in public/img. A project shows them until photos are
// uploaded for it in the dashboard (ProjectImage); then only the uploaded ones show.
const COVERS: Record<string, string> = {
  "courtyard-house": "/img/hero-courtyard.webp",
  "stone-pavilion": "/img/pavilion.webp",
};

type Figure = { src: string; caption: Translated };

const GALLERIES: Record<string, Figure[]> = {
  "courtyard-house": [
    {
      src: "/img/interior-hall.webp",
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
      src: "/img/stairs.webp",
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
      src: "/img/hand.webp",
      caption: {
        en: "Selecting slabs for the curved wall",
        ar: "اختيار الألواح للجدار المنحني",
        fr: "Sélection des dalles pour le mur courbe",
        es: "Selección de losas para el muro curvo",
        it: "Scelta delle lastre per la parete curva",
        ru: "Отбор плит для изогнутой стены",
        ko: "곡면 벽에 쓸 슬랩 선별",
      },
    },
    {
      src: "/img/story-blocks.webp",
      caption: {
        en: "Blocks reserved for the project",
        ar: "كتل محجوزة للمشروع",
        fr: "Blocs réservés pour le projet",
        es: "Bloques reservados para el proyecto",
        it: "Blocchi riservati al progetto",
        ru: "Блоки, зарезервированные для проекта",
        ko: "프로젝트용으로 확보한 블록",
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
    const [cover, ...others] = gallery;
    return {
      cover: photoUrl(cover.image.key),
      figures: others.map(({ image, caption }) => ({
        src: photoUrl(image.key),
        caption: pickText(caption, locale),
      })),
    };
  }
  return {
    cover: COVERS[slug] ?? null,
    figures: (GALLERIES[slug] ?? []).map(({ src, caption }) => ({
      src,
      caption: pickText(caption, locale),
    })),
  };
}
