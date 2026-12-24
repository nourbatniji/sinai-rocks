import { getContentBlocks } from "@/lib/content";
import { pickText } from "@/lib/translations";

// The five production stages, in order. The pictures are temporary (public/img)
// until the real ones are uploaded to R2. The texts come from the ContentBlock table.
const STAGES = [
  { key: "quarry", image: "/img/wwd-quarry.webp" },
  { key: "block", image: "/img/story-blocks.webp" },
  { key: "slab", image: "/img/wwd-cutting.webp" },
  { key: "finish", image: "/img/hand.webp" },
  { key: "delivery", image: "/img/wwd-export.webp" },
] as const;

export type ProcessStage = {
  key: (typeof STAGES)[number]["key"];
  image: string;
  title: string;
  description: string;
  detail: string;
  service: string;
};

export async function getProcessStages(locale: string): Promise<ProcessStage[]> {
  const blocks = await getContentBlocks();
  const text = (key: string) =>
    pickText(blocks.find((block) => block.key === key)?.text, locale);

  return STAGES.map(({ key, image }) => ({
    key,
    image,
    title: text(`process.${key}.title`),
    description: text(`process.${key}.description`),
    detail: text(`process.${key}.detail`),
    service: text(`process.${key}.service`),
  }));
}
