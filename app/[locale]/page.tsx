import { setRequestLocale } from "next-intl/server";
import { FeaturedStones } from "@/components/home/FeaturedStones";
import { Hero } from "@/components/home/Hero";
import { HomeCta } from "@/components/home/HomeCta";
import { Process } from "@/components/home/Process";
import { SelectedProjects } from "@/components/home/SelectedProjects";
import { Story } from "@/components/home/Story";
import { TrustStrip } from "@/components/home/TrustStrip";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <TrustStrip />
      <Story />
      <FeaturedStones />
      <Process />
      <SelectedProjects />
      <HomeCta />
    </>
  );
}
