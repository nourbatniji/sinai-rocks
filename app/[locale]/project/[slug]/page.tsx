import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SampleButton } from "@/components/samples/buttons";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ArrowIcon, ChevronRightIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { Link } from "@/i18n/navigation";
import { getProject } from "@/lib/projects";

type Props = { params: Promise<{ locale: string; slug: string }> };

// Like the other pages: built on the first visit, then cached.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getProject(slug, locale);
  if (!project) return {};

  const t = await getTranslations({ locale, namespace: "ProjectPage" });
  return {
    title: t("metaTitle", { name: project.title }),
    description: project.description || t("fallbackDescription", { name: project.title }),
  };
}

export default async function ProjectPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const project = await getProject(slug, locale);
  if (!project) notFound();

  const [t, tStone] = await Promise.all([
    getTranslations("ProjectPage"),
    getTranslations("Stone"),
  ]);
  const { story, stone, next, figures } = project;

  const facts = [
    { label: t("facts.location"), value: project.location },
    { label: t("facts.sector"), value: project.sector },
    { label: t("facts.year"), value: project.year },
    { label: t("facts.stone"), value: project.quantity },
  ].filter((fact) => fact.value);

  return (
    <>
      <div className="wrap">
        <Breadcrumbs
          items={[{ label: t("breadcrumb"), href: "/projects" }, { label: project.title }]}
        />
        <div className="phead">
          <h1 className="h1">{project.title}</h1>
          <Link className="link" href="/projects">
            {t("all")} <ChevronRightIcon />
          </Link>
        </div>
      </div>

      {project.cover && (
        <div className="pj-hero">
          <Image
            src={project.cover}
            alt={project.title}
            fill
            sizes="(max-width: 820px) 640px, max(100vw, 1440px)"
            loading="eager"
            fetchPriority="high"
          />
        </div>
      )}

      <div className="wrap">
        <div className="facts">
          {facts.map((fact) => (
            <div key={fact.label}>
              <h6>{fact.label}</h6>
              <p>{fact.value}</p>
            </div>
          ))}
        </div>

        {story && <Chapter number="01" title={t("brief")} {...story.brief} />}

        {figures.length > 0 && (
          <Reveal className="pair">
            {figures.map((figure) => (
              <figure key={figure.src}>
                <Image
                  src={figure.src}
                  alt=""
                  width={636}
                  height={580}
                  sizes="(max-width: 820px) 100vw, 50vw"
                  style={{ height: "auto" }}
                />
                {figure.caption && <figcaption>{figure.caption}</figcaption>}
              </figure>
            ))}
          </Reveal>
        )}

        {story && <Chapter number="02" title={t("installation")} {...story.installation} />}
      </div>

      {stone && (
        <section className="sec tight sand">
          <Reveal className="wrap pstone">
            <Image
              src={stone.image}
              alt=""
              width={264}
              height={196}
              sizes="(max-width: 820px) 100vw, 264px"
              style={{ height: "auto" }}
            />
            <div>
              <span className="eyebrow">{t("stone.eyebrow")}</span>
              <h2 className="h1" style={{ margin: "12px 0 8px" }}>
                {stone.name}
              </h2>
              <p className="meta">
                {tStone(`type.${stone.type}`)}
                {story && (
                  <>
                    <i>•</i>
                    {story.finishes}
                  </>
                )}
              </p>
            </div>
            <div style={{ display: "grid", gap: 10 }}>
              <Link className="btn btn-ghost" href={`/stone/${stone.slug}`}>
                {t("stone.view")} <ArrowIcon />
              </Link>
              <SampleButton slug={stone.slug} />
              <Link className="btn btn-primary" href={`/contact?catalog=1&stone=${stone.slug}`}>
                {t("stone.catalog")} <ArrowIcon />
              </Link>
            </div>
          </Reveal>
        </section>
      )}

      {next && (
        <Link className="next-pj" href={`/project/${next.slug}`}>
          {next.cover && (
            <Image
              src={next.cover}
              alt=""
              fill
              sizes="(max-width: 820px) 640px, 100vw"
            />
          )}
          <div className="ov">
            <span className="eyebrow ruled">{t("next")}</span>
            <h2 className="h1">{next.title}</h2>
          </div>
        </Link>
      )}
    </>
  );
}

// A numbered part of the story: its name, a large sentence and the detail.
function Chapter({
  number,
  title,
  lead,
  text,
}: {
  number: string;
  title: string;
  lead: string;
  text: string;
}) {
  return (
    <Reveal className="brief">
      <span className="eyebrow">
        <span className="n">{number}.</span>
        {title}
      </span>
      <p className="lead">{lead}</p>
      <p>{text}</p>
    </Reveal>
  );
}
