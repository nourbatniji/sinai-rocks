import { getTranslations } from "next-intl/server";
import { HeroSlider } from "./HeroSlider";

// The three cover slides: only the picture is fixed here, all text comes from locales/*/messages.json.
const SLIDES = [
  { key: "quarry", image: "/img/hero-quarry.webp" },
  { key: "team", image: "/img/hero-team.webp" },
  { key: "courtyard", image: "/img/hero-courtyard.webp" },
] as const;

export async function Hero() {
  const t = await getTranslations("Hero");

  const slides = SLIDES.map(({ key, image }) => ({
    key,
    image,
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
        quote: t("cta.quote"),
        previous: t("controls.previous"),
        next: t("controls.next"),
      }}
    />
  );
}
