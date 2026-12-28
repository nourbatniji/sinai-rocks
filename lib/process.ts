import { getTexts } from "@/lib/content";
import { getSitePhotos } from "@/lib/site-photos";

// The five production stages, in order. The texts and pictures come from the ContentBlock table.
const STAGES = ["quarry", "block", "slab", "finish", "delivery"] as const;

export type ProcessStage = {
  key: (typeof STAGES)[number];
  image: string;
  title: string;
  description: string;
  detail: string;
  service: string;
};

export async function getProcessStages(locale: string): Promise<ProcessStage[]> {
  const [text, photo] = await Promise.all([getTexts(locale), getSitePhotos()]);

  return STAGES.map((key) => ({
    key,
    image: photo(`process.${key}.image`),
    title: text(`process.${key}.title`),
    description: text(`process.${key}.description`),
    detail: text(`process.${key}.detail`),
    service: text(`process.${key}.service`),
  }));
}
