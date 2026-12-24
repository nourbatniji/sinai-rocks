import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { TrustStrip } from "@/components/home/TrustStrip";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { ArrowIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/ui/SectionHead";
import { Link } from "@/i18n/navigation";
import { getSiteStats } from "@/lib/stats";

type Props = { params: Promise<{ locale: string }> };

const WORK = ["quarrying", "cutting", "export"] as const;
const WORK_IMAGES = {
  quarrying: "/img/wwd-quarry.webp",
  cutting: "/img/wwd-cutting.webp",
  export: "/img/wwd-export.webp",
};
const CLIENTS = ["architects", "contractors", "importers"] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AboutPage" });
  return { title: t("metaTitle"), description: t("lead") };
}

// The layout on phones differs a lot from the desktop one: see "About page" in globals.css.
export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, stats] = await Promise.all([getTranslations("AboutPage"), getSiteStats(locale)]);

  // The same numbers as the strip above, so the two can never disagree.
  const milestones = [
    { key: "founded", value: stats.founded },
    { key: "stones", value: stats.stones },
    { key: "finishes", value: stats.finishes },
    { key: "countries", value: stats.countries },
  ] as const;

  return (
    <div className="about">
      <div className="wrap">
        <Breadcrumbs items={[{ label: t("breadcrumb") }]} />
      </div>

      {/* The title and the cover photo. On phones the title sits on the photo. */}
      <div className="ab-top">
        <div className="ab-head">
          <div className="wrap">
            <div className="phead">
              <h1 className="h1">{t("title")}</h1>
              <p>{t("lead")}</p>
            </div>
          </div>
        </div>
        <div className="ab-hero">
          <Image
            src="/img/hero-team.webp"
            alt=""
            fill
            sizes="(max-width: 820px) 300vw, 100vw"
            loading="eager"
            fetchPriority="high"
          />
        </div>
      </div>

      <TrustStrip />

      <section className="sec ab-team">
        <div className="wrap team">
          <Reveal>
            <span className="eyebrow">
              <span className="n">01.</span>
              {t("team.eyebrow")}
            </span>
            <h2 className="h1">{t("team.title")}</h2>
            <p>{t("team.text1")}</p>
            <p>{t("team.text2")}</p>
            <Link className="link" href="/collection" style={{ marginTop: 16 }}>
              {t("team.link")} <ArrowIcon />
            </Link>
          </Reveal>
          <Reveal className="ab-photo">
            <Image
              src="/img/hand.webp"
              alt=""
              width={624}
              height={582}
              sizes="(max-width: 820px) 100vw, 50vw"
              style={{ height: "auto" }}
            />
          </Reveal>
        </div>
      </section>

      <section className="sec sand">
        <div className="wrap">
          <SectionHead
            number="02"
            title={t("work.title")}
            action={
              <Link className="link" href="/#process">
                {t("work.link")} <ArrowIcon />
              </Link>
            }
          />
          {/* A swipeable row on phones, so it can be focused and scrolled with the keyboard. */}
          <div className="wwd-row" role="region" aria-label={t("work.title")} tabIndex={0}>
            <Reveal className="grid3 wwd">
              {WORK.map((key, i) => (
                <article className="card" key={key}>
                  <div className="ph">
                    <Image
                      src={WORK_IMAGES[key]}
                      alt=""
                      fill
                      sizes="(max-width: 820px) 80vw, 33vw"
                    />
                  </div>
                  <div className="cap">
                    <div>
                      <span className="step" aria-hidden="true">
                        0{i + 1} / 0{WORK.length}
                      </span>
                      <h3 className="h3">{t(`work.items.${key}.title`)}</h3>
                      <p>{t(`work.items.${key}.text`)}</p>
                    </div>
                  </div>
                </article>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <SectionHead number="03" title={t("milestones.title")} />
          <Reveal className="timeline">
            {milestones.map(({ key, value }) => (
              <div key={key}>
                <b>{value}</b>
                <p>{t(`milestones.${key}`)}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <div className="wrap">
        <hr className="rule" />
      </div>

      <section className="sec sky ab-who">
        <div className="wrap who">
          <Reveal className="ab-photo">
            <Image
              src="/img/interior-hall.webp"
              alt=""
              width={624}
              height={568}
              sizes="(max-width: 820px) 100vw, 50vw"
              style={{ height: "auto" }}
            />
          </Reveal>
          <Reveal>
            <span className="eyebrow">
              <span className="n">04.</span>
              {t("who.eyebrow")}
            </span>
            <div className="acc">
              {CLIENTS.map((key, i) => (
                <details key={key} open={i === 0}>
                  <summary>
                    <h3 className="h3">{t(`who.items.${key}.title`)}</h3>
                    <span className="pm" />
                  </summary>
                  <p>{t(`who.items.${key}.text`)}</p>
                </details>
              ))}
            </div>
            <Link className="link" href="/projects">
              {t("who.link")} <ArrowIcon />
            </Link>
          </Reveal>
        </div>
      </section>

      <CtaBand title={t("cta.title")} action={t("cta.action")} href="/quote" />
    </div>
  );
}
