import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ProjectCard } from "@/components/project/ProjectCard";
import { ArrowIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHead } from "@/components/ui/SectionHead";
import { getProjectCards } from "@/lib/projects";

// Section 04 of the home page: the published projects.
export async function SelectedProjects() {
  const locale = await getLocale();
  const [t, projects] = await Promise.all([
    getTranslations("Home.projects"),
    getProjectCards(locale),
  ]);

  return (
    <section className="sec">
      <div className="wrap">
        <SectionHead
          number="04"
          title={t("title")}
          action={
            <Link className="link" href="/projects">
              {t("link")} <ArrowIcon />
            </Link>
          }
        />
        <Reveal className="proj">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
