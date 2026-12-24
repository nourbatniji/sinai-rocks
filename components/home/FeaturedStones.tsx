import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { StoneCard } from "@/components/stone/StoneCard";
import { ArrowIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/ui/SectionHead";
import { getFeaturedStones } from "@/lib/stones";

// Section 02 of the home page: the stones marked as featured in the database.
export async function FeaturedStones() {
  const locale = await getLocale();
  const [t, stones] = await Promise.all([
    getTranslations("Home.featured"),
    getFeaturedStones(locale),
  ]);

  return (
    <section className="sec">
      <div className="wrap">
        <SectionHead
          number="02"
          title={t("title")}
          action={
            <Link className="link" href="/collection">
              {t("link")} <ArrowIcon />
            </Link>
          }
        />
        <Reveal className="grid3">
          {stones.map((stone) => (
            <StoneCard key={stone.slug} stone={stone} showFinishes />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
