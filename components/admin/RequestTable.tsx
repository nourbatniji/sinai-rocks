import Link from "next/link";
import { dateText } from "@/lib/admin/labels";
import type { RequestRow } from "@/lib/admin/requests";

export function RequestTable({ requests, empty }: { requests: RequestRow[]; empty: string }) {
  if (requests.length === 0) return <p className="admin-empty">{empty}</p>;

  return (
    <table className="admin-table">
      <thead>
        <tr>
          <th>From</th>
          <th>Asks for</th>
          <th className="wide">Country</th>
          <th className="wide">Date</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {requests.map((request) => (
          <tr key={request.id}>
            <td>
              <Link href={`/admin/requests/${request.id}`}>{request.name}</Link>
              {request.company && <small>{request.company}</small>}
              {request.emailFailed && <small className="admin-error">Email not sent</small>}
            </td>
            <td>
              {request.stones.slice(0, 2).join(", ") || "No stone chosen"}
              {request.stones.length > 2 && ` and ${request.stones.length - 2} more`}
              {request.catalog && <small>Wants the catalog</small>}
              {request.samples && <small>Wants samples</small>}
            </td>
            <td className="wide">{request.country}</td>
            <td className="wide">{dateText(request.createdAt)}</td>
            <td>
              <span className={request.done ? "admin-tag" : "admin-tag on"}>
                {request.done ? "Done" : "New"}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
