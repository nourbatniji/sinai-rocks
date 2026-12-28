import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CollectionBrowser } from "@/components/collection/CollectionBrowser";
import { StoneCard } from "@/components/stone/StoneCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { getCollection } from "@/lib/stones";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Collection" });
  return { title: t("metaTitle") };
}

export default async function CollectionPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, { stones, finishes }] = await Promise.all([
    getTranslations("Collection"),
    getCollection(locale),
  ]);

  const cards = Object.fromEntries(
    stones.map(({ card }) => [
      card.slug,
      <StoneCard key={card.slug} stone={card} sizes="(max-width: 820px) 64vw, 35vw" />,
    ]),
  );

  return (
    <>
      <div className="wrap">
        <Breadcrumbs items={[{ label: t("breadcrumb") }]} />
        <CollectionBrowser
          stones={stones.map((stone) => stone.filterData)}
          cards={cards}
          finishes={finishes}
        />
      </div>
      <CtaBand
        title={t("cta.title")}
        text={t("cta.text")}
        action={t("cta.action")}
        href="/contact"
      />
    </>
  );
}
