import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/admin/Notice";
import { PageHead } from "@/components/admin/PageHead";
import { getProjectList } from "@/lib/admin/projects";

export const metadata: Metadata = { title: "Projects" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ProjectsPage({ searchParams }: Props) {
  const [projects, { done }] = await Promise.all([getProjectList(), searchParams]);

  return (
    <>
      <PageHead title={`Projects (${projects.length})`}>
        <Link className="admin-btn primary" href="/admin/projects/new">
          Add a project
        </Link>
      </PageHead>
      <Notice done={done} />
      {projects.length === 0 ? (
        <p className="admin-empty">No projects yet.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th className="wide">Location</th>
              <th>Stone</th>
              <th className="wide">Year</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id}>
                <td>
                  <Link href={`/admin/projects/${project.id}`}>{project.title}</Link>
                </td>
                <td className="wide">{project.location || "–"}</td>
                <td>{project.stone || "–"}</td>
                <td className="wide">{project.year ?? "–"}</td>
                <td>
                  <span className={project.published ? "admin-tag on" : "admin-tag"}>
                    {project.published ? "Published" : "Hidden"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
