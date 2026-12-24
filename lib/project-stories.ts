// TEMPORARY. The long texts of a project page are not in the database yet.
// Only a project with its own text gets these sections: the prototype shows the
// Courtyard House text on every project, which would be wrong for the others.

type Text = { en: string; ar: string };

type Story = {
  finishes: Text;
  brief: { lead: Text; text: Text };
  installation: { lead: Text; text: Text };
};

const STORIES: Record<string, Story> = {
  "courtyard-house": {
    finishes: { en: "Honed & brushed", ar: "مطفي ومُفرّش" },
    brief: {
      lead: {
        en: "The architects wanted the entrance hall, courtyard and pool terrace to feel like one continuous stone floor.",
        ar: "أراد المعماريون أن تبدو صالة المدخل والفناء وتراس المسبح كأرضية حجرية واحدة متصلة.",
      },
      text: {
        en: "The same slab can look almost white in the midday sun and golden in a shaded hall. We laid samples on both sides of the threshold before selecting the blocks.",
        ar: "قد يبدو اللوح نفسه أبيض تقريباً تحت شمس الظهيرة وذهبياً في صالة مظللة. لذلك وضعنا عيّنات على جانبي العتبة قبل اختيار الكتل.",
      },
    },
    installation: {
      lead: {
        en: "We chose the finish to suit the light in each space.",
        ar: "اخترنا التشطيب ليناسب الضوء في كل مساحة.",
      },
      text: {
        en: "We paired indoor tiles with outdoor treads cut from the same blocks. Honing gives the hall floor a soft sheen. On the steps, a brushed finish brings out the grain in direct sunlight.",
        ar: "نسّقنا البلاط الداخلي مع درجات خارجية مقطوعة من نفس الكتل. التشطيب المطفي يعطي أرضية الصالة لمعاناً ناعماً، وعلى الدرج يُبرز التشطيب المفرّش الحبيبات تحت الشمس المباشرة.",
      },
    },
  },
};

export function getProjectStory(slug: string): Story | null {
  return STORIES[slug] ?? null;
}
