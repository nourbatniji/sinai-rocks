// TEMPORARY. The long texts of a project page are not in the database yet.
// Only a project with its own text gets these sections: the prototype shows the
// Courtyard House text on every project, which would be wrong for the others.

type Text = { en: string; ar: string; fr: string };

type Story = {
  finishes: Text;
  brief: { lead: Text; text: Text };
  installation: { lead: Text; text: Text };
};

const STORIES: Record<string, Story> = {
  "courtyard-house": {
    finishes: { en: "Honed & brushed", ar: "مطفي ومُفرّش", fr: "Adouci et brossé" },
    brief: {
      lead: {
        en: "The architects wanted the entrance hall, courtyard and pool terrace to feel like one continuous stone floor.",
        ar: "أراد المعماريون أن تبدو صالة المدخل والفناء وتراس المسبح كأرضية حجرية واحدة متصلة.",
        fr: "Les architectes voulaient que le hall d’entrée, le patio et la terrasse de la piscine forment un seul sol de pierre continu.",
      },
      text: {
        en: "The same slab can look almost white in the midday sun and golden in a shaded hall. We laid samples on both sides of the threshold before selecting the blocks.",
        ar: "قد يبدو اللوح نفسه أبيض تقريباً تحت شمس الظهيرة وذهبياً في صالة مظللة. لذلك وضعنا عيّنات على جانبي العتبة قبل اختيار الكتل.",
        fr: "Une même dalle peut paraître presque blanche sous le soleil de midi et dorée dans un hall à l’ombre. Nous avons posé des échantillons des deux côtés du seuil avant de choisir les blocs.",
      },
    },
    installation: {
      lead: {
        en: "We chose the finish to suit the light in each space.",
        ar: "اخترنا التشطيب ليناسب الضوء في كل مساحة.",
        fr: "Nous avons choisi la finition en fonction de la lumière de chaque espace.",
      },
      text: {
        en: "We paired indoor tiles with outdoor treads cut from the same blocks. Honing gives the hall floor a soft sheen. On the steps, a brushed finish brings out the grain in direct sunlight.",
        ar: "نسّقنا البلاط الداخلي مع درجات خارجية مقطوعة من نفس الكتل. التشطيب المطفي يعطي أرضية الصالة لمعاناً ناعماً، وعلى الدرج يُبرز التشطيب المفرّش الحبيبات تحت الشمس المباشرة.",
        fr: "Nous avons associé les carreaux intérieurs à des marches extérieures taillées dans les mêmes blocs. L’adoucissage donne au sol du hall un éclat discret. Sur les marches, la finition brossée fait ressortir le grain en plein soleil.",
      },
    },
  },
};

export function getProjectStory(slug: string): Story | null {
  return STORIES[slug] ?? null;
}
