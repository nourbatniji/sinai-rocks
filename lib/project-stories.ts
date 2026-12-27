import type { Translated } from "@/lib/domain";

// TEMPORARY. The long texts of a project page are not in the database yet.
// Only a project with its own text gets these sections: the prototype shows the
// Courtyard House text on every project, which would be wrong for the others.

type Story = {
  finishes: Translated;
  brief: { lead: Translated; text: Translated };
  installation: { lead: Translated; text: Translated };
};

const STORIES: Record<string, Story> = {
  "courtyard-house": {
    finishes: {
      en: "Honed & brushed",
      ar: "مطفي ومُفرّش",
      fr: "Adouci et brossé",
      es: "Apomazado y cepillado",
      it: "Levigato e spazzolato",
      ru: "Шлифованная и брашированная",
      ko: "혼드 & 브러시",
    },
    brief: {
      lead: {
        en: "The architects wanted the entrance hall, courtyard and pool terrace to feel like one continuous stone floor.",
        ar: "أراد المعماريون أن تبدو صالة المدخل والفناء وتراس المسبح كأرضية حجرية واحدة متصلة.",
        fr: "Les architectes voulaient que le hall d’entrée, le patio et la terrasse de la piscine forment un seul sol de pierre continu.",
        es: "Los arquitectos querían que el vestíbulo, el patio y la terraza de la piscina se percibieran como un único suelo continuo de piedra.",
        it: "Gli architetti volevano che ingresso, corte e terrazza della piscina apparissero come un unico pavimento continuo in pietra.",
        ru: "Архитекторы хотели, чтобы холл, внутренний двор и терраса у бассейна воспринимались как единый каменный пол.",
        ko: "건축가는 현관 홀, 중정, 수영장 테라스가 하나로 이어진 석재 바닥처럼 보이기를 원했습니다.",
      },
      text: {
        en: "The same slab can look almost white in the midday sun and golden in a shaded hall. We laid samples on both sides of the threshold before selecting the blocks.",
        ar: "قد يبدو اللوح نفسه أبيض تقريباً تحت شمس الظهيرة وذهبياً في صالة مظللة. لذلك وضعنا عيّنات على جانبي العتبة قبل اختيار الكتل.",
        fr: "Une même dalle peut paraître presque blanche sous le soleil de midi et dorée dans un hall à l’ombre. Nous avons posé des échantillons des deux côtés du seuil avant de choisir les blocs.",
        es: "Una misma losa puede verse casi blanca al sol del mediodía y dorada en un vestíbulo en sombra. Colocamos muestras a ambos lados del umbral antes de elegir los bloques.",
        it: "La stessa lastra può sembrare quasi bianca sotto il sole di mezzogiorno e dorata in un ingresso in ombra. Abbiamo posato campioni ai due lati della soglia prima di scegliere i blocchi.",
        ru: "Одна и та же плита может казаться почти белой под полуденным солнцем и золотистой в тенистом холле. Прежде чем выбрать блоки, мы разложили образцы по обе стороны порога.",
        ko: "같은 슬랩도 한낮의 햇빛 아래에서는 거의 흰색으로, 그늘진 홀에서는 황금빛으로 보일 수 있습니다. 블록을 고르기 전에 문턱 양쪽에 샘플을 놓아 확인했습니다.",
      },
    },
    installation: {
      lead: {
        en: "We chose the finish to suit the light in each space.",
        ar: "اخترنا التشطيب ليناسب الضوء في كل مساحة.",
        fr: "Nous avons choisi la finition en fonction de la lumière de chaque espace.",
        es: "Elegimos el acabado según la luz de cada espacio.",
        it: "Abbiamo scelto la finitura in base alla luce di ogni ambiente.",
        ru: "Мы подобрали отделку под освещение каждого пространства.",
        ko: "공간마다의 빛에 맞춰 마감을 선택했습니다.",
      },
      text: {
        en: "We paired indoor tiles with outdoor treads cut from the same blocks. Honing gives the hall floor a soft sheen. On the steps, a brushed finish brings out the grain in direct sunlight.",
        ar: "نسّقنا البلاط الداخلي مع درجات خارجية مقطوعة من نفس الكتل. التشطيب المطفي يعطي أرضية الصالة لمعاناً ناعماً، وعلى الدرج يُبرز التشطيب المفرّش الحبيبات تحت الشمس المباشرة.",
        fr: "Nous avons associé les carreaux intérieurs à des marches extérieures taillées dans les mêmes blocs. L’adoucissage donne au sol du hall un éclat discret. Sur les marches, la finition brossée fait ressortir le grain en plein soleil.",
        es: "Combinamos baldosas interiores con peldaños exteriores cortados de los mismos bloques. El apomazado da al suelo del vestíbulo un brillo suave. En los peldaños, el cepillado resalta el grano bajo el sol directo.",
        it: "Abbiamo abbinato le piastrelle interne a gradini esterni tagliati dagli stessi blocchi. La levigatura dona al pavimento dell’ingresso una lucentezza morbida. Sui gradini, la spazzolatura fa risaltare la grana sotto il sole diretto.",
        ru: "Плитку в интерьере мы дополнили наружными ступенями из тех же блоков. Шлифовка придаёт полу холла мягкий блеск. На ступенях брашированная поверхность подчёркивает зерно под прямым солнцем.",
        ko: "실내 타일과 같은 블록에서 잘라낸 외부 디딤판을 함께 사용했습니다. 혼드 마감은 홀 바닥에 은은한 광택을 줍니다. 계단에서는 브러시 마감이 직사광선 아래 결을 살려 줍니다.",
      },
    },
  },
};

export function getProjectStory(slug: string): Story | null {
  return STORIES[slug] ?? null;
}
