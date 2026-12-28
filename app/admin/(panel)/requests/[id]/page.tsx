import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ActionButton } from "@/components/admin/ActionButton";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { PageHead } from "@/components/admin/PageHead";
import { toId } from "@/lib/admin/forms";
import { dateText, languageName } from "@/lib/admin/labels";
import { getRequest } from "@/lib/admin/requests";
import { deleteRequest, resendRequestEmail, setRequestStatus } from "../actions";

export const metadata: Metadata = { title: "Request" };

type Props = { params: Promise<{ id: string }> };

export default async function RequestPage({ params }: Props) {
  const id = toId((await params).id);
  const request = id && (await getRequest(id));
  if (!request) notFound();

  const subject = encodeURIComponent(`Your request no. ${request.id} – Sinai Rock`);
  const facts: [string, ReactNode][] = [
    ["Premium catalog", request.catalog ? "Yes, please send it" : "No"],
    ["Stones", request.stones.join(", ")],
    ["Samples", request.samples ? "Yes, 10 × 10 cm samples" : "No"],
    ["Format", request.format],
    ["Finish", request.finish],
    ["Quantity", request.quantity],
    ["Destination", request.destination],
    ["Needed by", request.neededBy],
    ["Notes", request.notes],
  ];
  const person: [string, ReactNode][] = [
    ["Name", request.name],
    ["Company", request.company],
    ["Country", request.country],
    [
      "Email",
      <a key="email" href={`mailto:${request.email}?subject=${subject}`}>
        {request.email}
      </a>,
    ],
    ["Phone", request.phone && <a href={`tel:${request.phone}`}>{request.phone}</a>],
    ["Language", languageName(request.locale)],
  ];

  return (
    <>
      <PageHead
        title={`Request no. ${request.id}`}
        back={{ href: "/admin/requests", label: "Requests" }}
      >
        <form action={setRequestStatus.bind(null, request.id, request.done ? "NEW" : "DONE")}>
          <button type="submit" className={request.done ? "admin-btn" : "admin-btn primary"}>
            {request.done ? "Mark as new again" : "Mark as done"}
          </button>
        </form>
        <DeleteButton
          action={deleteRequest.bind(null, request.id)}
          title={`Delete request no. ${request.id}?`}
          text={`The request from ${request.name}, with the contact details, is deleted. This cannot be undone.`}
        />
      </PageHead>
      <p className="admin-hint">
        <span className={request.done ? "admin-tag" : "admin-tag on"}>
          {request.done ? "Done" : "New"}
        </span>{" "}
        Sent on {dateText(request.createdAt)}, Cairo time
      </p>
      {request.emailStatus === "FAILED" && (
        <div className="admin-notice warn">
          <p>The email about this request was not sent to your inbox.</p>
          <ActionButton
            action={resendRequestEmail.bind(null, request.id)}
            about="Send the email about this request again"
          >
            Send it again
          </ActionButton>
        </div>
      )}

      <div className="admin-panels">
        <Facts title="Request" facts={facts} />
        <div>
          <Facts title="Contact" facts={person} />
          <div className="admin-form-end">
            <a className="admin-btn" href={`mailto:${request.email}?subject=${subject}`}>
              Answer by email
            </a>
            {request.phone && (
              <a
                className="admin-btn"
                href={`https://wa.me/${request.phone.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
              >
                Open WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Facts({ title, facts }: { title: string; facts: [string, ReactNode][] }) {
  return (
    <section className="admin-facts">
      <h2>{title}</h2>
      <dl>
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd dir="auto">{value || "–"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
