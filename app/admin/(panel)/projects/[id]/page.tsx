import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { Notice } from "@/components/admin/Notice";
import { PageHead } from "@/components/admin/PageHead";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { ProjectPhotos } from "@/components/admin/ProjectPhotos";
import { toId } from "@/lib/admin/forms";
import { getProjectDetails, getStoneOptions } from "@/lib/admin/projects";
import { deleteProject, saveProject } from "../actions";

export const metadata: Metadata = { title: "Edit a project" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProjectPage({ params, searchParams }: Props) {
  const id = toId((await params).id);
  const { done } = await searchParams;
  const [project, stones] = await Promise.all([id && getProjectDetails(id), getStoneOptions()]);
  if (!project) notFound();

  return (
    <>
      <PageHead
        title={project.title.en ?? project.slug}
        back={{ href: "/admin/projects", label: "Projects" }}
      >
        {project.status === "PUBLISHED" && (
          <a
            className="admin-btn"
            href={`/en/project/${project.slug}`}
            target="_blank"
            rel="noreferrer"
          >
            View on the website
          </a>
        )}
        <DeleteButton
          action={deleteProject.bind(null, project.id)}
          title={`Delete ${project.title.en}?`}
          text="Its page disappears from the website. This cannot be undone. To take it off the website for now, choose “Hidden” instead."
        />
      </PageHead>
      <Notice done={done} />
      <ProjectPhotos project={project} />
      <ProjectForm action={saveProject.bind(null, project.id)} project={project} stones={stones} />
    </>
  );
}
