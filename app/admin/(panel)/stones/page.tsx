import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Notice } from "@/components/admin/Notice";
import { PageHead } from "@/components/admin/PageHead";
import { getStoneList } from "@/lib/admin/stones";

export const metadata: Metadata = { title: "Stones" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function StonesPage({ searchParams }: Props) {
  const query = await searchParams;
  const read = (name: string) => (typeof query[name] === "string" ? query[name] : "");
  const filters = { q: read("q"), type: read("type"), status: read("status") };
  const { stones, total } = await getStoneList(filters);
  const filtered = Boolean(filters.q || filters.type || filters.status);

  return (
    <>
      <PageHead title={`Stones (${total})`}>
        <Link className="admin-btn primary" href="/admin/stones/new">
          Add a stone
        </Link>
      </PageHead>
      <Notice done={query.done} />

      <form className="admin-filters">
        <input type="search" name="q" aria-label="Search by name" placeholder="Search by name" defaultValue={filters.q} />
        <select name="type" aria-label="Type" defaultValue={filters.type}>
          <option value="">Marble and granite</option>
          <option value="marble">Marble</option>
          <option value="granite">Granite</option>
        </select>
        <select name="status" aria-label="Who sees it" defaultValue={filters.status}>
          <option value="">Published and hidden</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Hidden</option>
        </select>
        <button type="submit" className="admin-btn">
          Show
        </button>
        {filtered && <Link href="/admin/stones">Show all</Link>}
      </form>

      {stones.length === 0 ? (
        <p className="admin-empty">No stone matches.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th className="wide">Arabic</th>
              <th>Type</th>
              <th className="wide">Finishes</th>
              <th className="wide">Home page</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {stones.map((stone) => (
              <tr key={stone.id}>
                <td>
                  <Link className="admin-with-image" href={`/admin/stones/${stone.id}`}>
                    <Image src={stone.image} alt="" width={44} height={44} />
                    {stone.name}
                  </Link>
                </td>
                <td className="wide" lang="ar">
                  {stone.arabic}
                </td>
                <td>{stone.type === "granite" ? "Granite" : "Marble"}</td>
                <td className="wide">{stone.finishes}</td>
                <td className="wide">{stone.featuredRank ?? "–"}</td>
                <td>
                  <span className={stone.published ? "admin-tag on" : "admin-tag"}>
                    {stone.published ? "Published" : "Hidden"}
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
