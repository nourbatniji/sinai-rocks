import { getTranslations } from "next-intl/server";
import { getSitePhotos } from "@/lib/site-photos";
import { HeroSlider } from "./HeroSlider";

// The three cover slides. Their text comes from locales/*/messages.json, their photos from the dashboard.
const SLIDES = ["quarry", "team", "courtyard"] as const;

export async function Hero() {
  const [t, photo] = await Promise.all([getTranslations("Hero"), getSitePhotos()]);

  const slides = SLIDES.map((key) => ({
    key,
    image: photo(`home.hero.${key}.image`),
    eyebrow: t(`slides.${key}.eyebrow`),
    title: t(`slides.${key}.title`),
    text: t(`slides.${key}.text`),
    tagTitle: t(`slides.${key}.tagTitle`),
    tagMeta: t(`slides.${key}.tagMeta`),
  }));

  return (
    <HeroSlider
      slides={slides}
      labels={{
        explore: t("cta.explore"),
        catalog: t("cta.catalog"),
        previous: t("controls.previous"),
        next: t("controls.next"),
      }}
    />
  );
}
