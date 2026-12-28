import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Notice } from "@/components/admin/Notice";
import { PageHead } from "@/components/admin/PageHead";
import { RequestTable } from "@/components/admin/RequestTable";
import { toId } from "@/lib/admin/forms";
import { getRequests } from "@/lib/admin/requests";
import { isEmailReady } from "@/lib/email";

export const metadata: Metadata = { title: "Requests" };

const PER_PAGE = 25;
const TABS = [
  { status: "NEW", label: "New" },
  { status: "DONE", label: "Done" },
  { status: "ALL", label: "All" },
] as const;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function RequestsPage({ searchParams }: Props) {
  const query = await searchParams;
  const status = TABS.find((tab) => tab.status === query.status)?.status ?? "NEW";
  const page = toId(String(query.page ?? "")) ?? 1;
  const { requests, total, pages } = await getRequests({ status, page, perPage: PER_PAGE });
  const link = (to: { status: string; page?: number }) =>
    `/admin/requests?status=${to.status}${to.page ? `&page=${to.page}` : ""}`;
  // The page may be gone, for example after deleting its last request.
  if (page > pages) redirect(link({ status, page: pages }));

  return (
    <>
      <PageHead title="Requests">
        {/* A file, not a page, so a plain link. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="admin-btn" href="/admin/requests/export">
          Download all (CSV)
        </a>
      </PageHead>
      <Notice done={query.done} />
      {!isEmailReady() && (
        <p className="admin-hint">
          Email alerts are off, so look here for new requests. See “Email” in README.md.
        </p>
      )}

      <nav className="admin-tabs" aria-label="Which requests">
        {TABS.map((tab) => (
          <Link
            key={tab.status}
            href={link(tab)}
            aria-current={tab.status === status ? "page" : undefined}
          >
            {tab.label}
            {tab.status === status && ` (${total})`}
          </Link>
        ))}
      </nav>

      <RequestTable
        requests={requests}
        empty={status === "NEW" ? "No new requests." : "No requests here."}
      />

      {pages > 1 && (
        <nav className="admin-pages" aria-label="Pages">
          {page > 1 && <Link href={link({ status, page: page - 1 })}>← Newer</Link>}
          <span>
            Page {page} of {pages}
          </span>
          {page < pages && <Link href={link({ status, page: page + 1 })}>Older →</Link>}
        </nav>
      )}
    </>
  );
}
