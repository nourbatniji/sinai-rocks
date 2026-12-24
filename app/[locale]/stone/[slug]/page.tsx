import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SpecTabs } from "@/components/stone/SpecTabs";
import { StoneCard } from "@/components/stone/StoneCard";
import { StoneViewer } from "@/components/stone/StoneViewer";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ArrowIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/ui/SectionHead";
import { Link } from "@/i18n/navigation";
import { getStone } from "@/lib/stones";

type Props = { params: Promise<{ locale: string; slug: string }> };

// Like the other pages: built on the first visit, then cached.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const stone = await getStone(slug, locale);
  if (!stone) return {};

  const t = await getTranslations({ locale, namespace: "StonePage" });
  return {
    title: t("metaTitle", { name: stone.name }),
    description: stone.description || t("fallbackDescription", { name: stone.name, type: stone.type }),
  };
}

export default async function StonePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const stone = await getStone(slug, locale);
  if (!stone) notFound();

  const [t, tStone, tCollection] = await Promise.all([
    getTranslations("StonePage"),
    getTranslations("Stone"),
    getTranslations("Collection"),
  ]);
  const { project } = stone;
  const description =
    stone.description || t("fallbackDescription", { name: stone.name, type: stone.type });

  const list = (items: string[]) => items.join(t("specs.listSeparator"));
  const general: [string, string][] = [
    [t("specs.type"), tStone(`type.${stone.type}`)],
    [t("specs.origin"), tStone("origin")],
    [t("specs.finishes"), list(stone.finishes.map((finish) => finish.name))],
  ];
  if (stone.combos.length > 0) general.push([t("specs.combos"), list(stone.combos)]);
  if (stone.finishNote) general.push([t("specs.note"), stone.finishNote]);
  general.push([t("specs.formats"), t("specs.formatsValue")]);

  const technical: [string, string][] = [
    [t("specs.density"), t("specs.onRequest")],
    [t("specs.absorption"), t("specs.onRequest")],
    [t("specs.compressive"), t("specs.onRequest")],
    [t("specs.flexural"), t("specs.onRequest")],
    [t("specs.standard"), "EN 1936 · EN 13755 · EN 1926"],
  ];

  return (
    <>
      <div className="wrap">
        <Breadcrumbs
          items={[{ label: tCollection("breadcrumb"), href: "/collection" }, { label: stone.name }]}
        />
        <StoneViewer
          key={stone.slug}
          stone={{
            slug: stone.slug,
            name: stone.name,
            type: stone.type,
            image: stone.image,
            hasPhoto: stone.hasPhoto,
            description,
            finishes: stone.finishes,
          }}
          morePhotos={
            project ? [...(project.cover ? [project.cover] : []), ...project.photos] : []
          }
        />
      </div>

      <section className="sec sand">
        <div className="wrap specs">
          <Reveal className="side">
            <div className="sec-head" style={{ margin: 0 }}>
              <div className="t">
                <span className="n">01.</span>
                <h2 className="h2">{t("specs.title")}</h2>
              </div>
            </div>
            <p>{t("specs.text")}</p>
          </Reveal>
          <Reveal>
            <SpecTabs
              tabs={[
                { label: t("specs.general"), rows: general },
                { label: t("specs.technical"), rows: technical },
              ]}
            />
          </Reveal>
        </div>
      </section>

      {project && (
        <>
          <section className="sec">
            <Reveal className="wrap inuse">
              {project.photos[0] && (
                <Image
                  src={project.photos[0]}
                  alt=""
                  width={624}
                  height={568}
                  sizes="(max-width: 820px) 100vw, 50vw"
                  style={{ height: "auto" }}
                />
              )}
              <div>
                <span className="eyebrow">
                  <span className="n">02.</span>
                  {t("inUse.eyebrow")}
                </span>
                <h2 className="h1">{project.title}</h2>
                <p className="loc">{project.location}</p>
                {project.quantity && (
                  <p>
                    {t("inUse.text", {
                      stone: stone.name,
                      project: project.title,
                      quantity: project.quantity,
                    })}
                  </p>
                )}
                <Link className="link" href={`/project/${project.slug}`}>
                  {t("inUse.link")} <ArrowIcon />
                </Link>
              </div>
            </Reveal>
          </section>
          <div className="wrap">
            <hr className="rule" />
          </div>
        </>
      )}

      {stone.related.length > 0 && (
        <section className="sec">
          <div className="wrap">
            <SectionHead
              number={project ? "03" : "02"}
              title={t("related.title")}
              action={
                <Link className="link" href="/collection">
                  {t("related.link")} <ArrowIcon />
                </Link>
              }
            />
            <Reveal className="grid3">
              {stone.related.map((card) => (
                <StoneCard key={card.slug} stone={card} />
              ))}
            </Reveal>
          </div>
        </section>
      )}
    </>
  );
}
