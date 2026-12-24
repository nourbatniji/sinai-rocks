// TEMPORARY. Project photos live in public/img until they are uploaded to R2
// and linked in the database (ProjectImage). Then this file is replaced by that link.
const COVERS: Record<string, string> = {
  "courtyard-house": "/img/hero-courtyard.webp",
  "stone-pavilion": "/img/pavilion.webp",
};

export function getProjectCover(slug: string): string | null {
  return COVERS[slug] ?? null;
}

type Caption = Record<"en" | "ar" | "es" | "it" | "fr" | "ko" | "ru", string>;
type Figure = { src: string; caption: Caption };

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

export function getProjectFigures(slug: string): Figure[] {
  return GALLERIES[slug] ?? [];
}

export function getProjectGallery(slug: string): string[] {
  return getProjectFigures(slug).map((figure) => figure.src);
}
