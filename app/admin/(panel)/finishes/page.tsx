import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/admin/Notice";
import { PageHead } from "@/components/admin/PageHead";
import { getFinishList } from "@/lib/admin/finishes";

export const metadata: Metadata = { title: "Finishes" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function FinishesPage({ searchParams }: Props) {
  const [finishes, { done }] = await Promise.all([getFinishList(), searchParams]);

  return (
    <>
      <PageHead title={`Finishes (${finishes.length})`}>
        <Link className="admin-btn primary" href="/admin/finishes/new">
          Add a finish
        </Link>
      </PageHead>
      <Notice done={done} />
      <table className="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Arabic</th>
            <th>Used by</th>
          </tr>
        </thead>
        <tbody>
          {finishes.map((finish) => (
            <tr key={finish.id}>
              <td>
                <Link href={`/admin/finishes/${finish.id}`}>{finish.name}</Link>
              </td>
              <td lang="ar">{finish.arabic}</td>
              <td>
                {finish.stones} {finish.stones === 1 ? "stone" : "stones"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
