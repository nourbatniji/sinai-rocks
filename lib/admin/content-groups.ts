// The website texts that can be edited, one group per page of the dashboard.
// The keys are those of the ContentBlock table (see lib/content.ts, stats.ts and process.ts).

export type ContentField = {
  key: string;
  label: string;
  hint?: string;
  // "texts" is written in every language. The others are one value for all languages.
  kind: "texts" | "long-texts" | "email" | "phone" | "year" | "number";
};

export type ContentGroup = { slug: string; title: string; where: string; fields: ContentField[] };

const stage = (slug: string, title: string): ContentGroup => ({
  slug,
  title: `Process: ${title}`,
  where: "Home page, “process” section",
  fields: [
    { key: `process.${slug}.title`, label: "Title", kind: "texts" },
    { key: `process.${slug}.description`, label: "Description", kind: "long-texts" },
    { key: `process.${slug}.detail`, label: "Detail", hint: "A few words.", kind: "texts" },
    { key: `process.${slug}.service`, label: "Service", hint: "A few words.", kind: "texts" },
  ],
});

export const CONTENT_GROUPS: ContentGroup[] = [
  {
    slug: "contact",
    title: "Contact details",
    where: "Footer, contact buttons and contact page",
    fields: [
      { key: "contact.email", label: "Email", kind: "email" },
      { key: "contact.phone", label: "Phone", hint: "With the country code: +20 …", kind: "phone" },
      { key: "contact.whatsapp", label: "WhatsApp", hint: "With the country code: +20 …", kind: "phone" },
      { key: "contact.address", label: "Address", kind: "texts" },
    ],
  },
  {
    slug: "numbers",
    title: "Company numbers",
    where: "Home page. The numbers of stones and finishes there are counted automatically.",
    fields: [
      { key: "stats.founded", label: "Founded in", kind: "year" },
      { key: "stats.countries", label: "Countries we export to", kind: "number" },
    ],
  },
  stage("quarry", "quarry"),
  stage("block", "block"),
  stage("slab", "slab"),
  stage("finish", "finish"),
  stage("delivery", "delivery"),
];

export const isTranslated = (field: ContentField) =>
  field.kind === "texts" || field.kind === "long-texts";
