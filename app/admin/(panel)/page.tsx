import Link from "next/link";
import { PageHead } from "@/components/admin/PageHead";
import { RequestTable } from "@/components/admin/RequestTable";
import { getOverview } from "@/lib/admin/overview";
import { getRequests } from "@/lib/admin/requests";

export default async function AdminPage() {
  const [overview, latest] = await Promise.all([
    getOverview(),
    getRequests({ status: "NEW", page: 1, perPage: 5 }),
  ]);

  const cards = [
    { href: "/admin/requests", label: "New requests", count: overview.newRequests },
    { href: "/admin/stones", label: "Stones", count: overview.stones },
    { href: "/admin/finishes", label: "Finishes", count: overview.finishes },
    { href: "/admin/projects", label: "Projects", count: overview.projects },
  ];

  return (
    <>
      <PageHead title="Overview" />
      <div className="admin-cards">
        {cards.map((card) => (
          <Link key={card.href} href={card.href} className="admin-card">
            <strong>{card.count}</strong>
            <span>{card.label}</span>
          </Link>
        ))}
      </div>
      <h2 className="admin-h2">Latest new requests</h2>
      <RequestTable requests={latest.requests} empty="No new requests." />
    </>
  );
}
