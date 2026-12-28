import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProjectCard } from "@/components/project/ProjectCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { Reveal } from "@/components/ui/Reveal";
import { getProjectCards } from "@/lib/projects";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ProjectsPage" });
  return { title: t("metaTitle"), description: t("text") };
}

export default async function ProjectsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [t, projects] = await Promise.all([
    getTranslations("ProjectsPage"),
    getProjectCards(locale),
  ]);

  return (
    <>
      <div className="wrap">
        <Breadcrumbs items={[{ label: t("title") }]} />
        <div className="phead">
          <h1 className="h1">{t("title")}</h1>
          <p>{t("text")}</p>
        </div>
        <Reveal className="proj proj-page">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} showYear />
          ))}
        </Reveal>
      </div>
      <CtaBand title={t("cta.title")} action={t("cta.action")} href="/contact?catalog=1" />
    </>
  );
}
