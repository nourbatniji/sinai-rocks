import type { Metadata } from "next";
import { PageHead } from "@/components/admin/PageHead";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { getStoneOptions } from "@/lib/admin/projects";
import { saveProject } from "../actions";

export const metadata: Metadata = { title: "Add a project" };

export default async function NewProjectPage() {
  const stones = await getStoneOptions();

  return (
    <>
      <PageHead title="Add a project" back={{ href: "/admin/projects", label: "Projects" }} />
      <p className="admin-hint">
        You can add its photos right after saving. To keep it off the website until then, choose “Hidden”.
      </p>
      <ProjectForm action={saveProject.bind(null, null)} stones={stones} />
    </>
  );
}
