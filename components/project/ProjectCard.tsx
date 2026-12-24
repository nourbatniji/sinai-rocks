import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "@/components/ui/icons";
import type { ProjectCardData } from "@/lib/projects";

// One project in a grid: cover photo with its stone as a tag, then title, place and sector.
export function ProjectCard({
  project,
  showYear = false,
}: {
  project: ProjectCardData;
  showYear?: boolean;
}) {
  const href = `/project/${project.slug}`;

  return (
    <article className="card">
      <Link href={href} className="ph">
        {project.cover && (
          <Image src={project.cover} alt="" fill sizes="(max-width: 820px) 100vw, 58vw" />
        )}
        {project.stoneName && <span className="tag">{project.stoneName}</span>}
      </Link>
      <Link href={href} className="cap">
        <div>
          <h3 className="h3">{project.title}</h3>
          <p className="meta">
            {project.location}
            <i>•</i>
            {project.sector}
            {showYear && project.year && (
              <>
                <i>•</i>
                {project.year}
              </>
            )}
          </p>
        </div>
        <ArrowIcon />
      </Link>
    </article>
  );
}
