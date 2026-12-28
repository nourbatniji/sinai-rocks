import { countryName, formatName, languageName, unitName } from "@/lib/admin/labels";
import type { Email } from "@/lib/email";

// The email the team gets for each request from the contact form. In English, like the dashboard.

export type RequestForEmail = {
  id: number;
  locale: string;
  catalog: boolean;
  samples: boolean;
  stones: string[]; // names
  format: string | null;
  finish: string | null; // name
  quantity: number | null;
  unit: string | null;
  destination: string | null;
  neededBy: string | null;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  country: string;
  notes: string | null;
};

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escape = (text: string) => text.replace(/[&<>"]/g, (character) => ENTITIES[character]);

// "dashboard" is the address of the request in the dashboard, when it is known.
export function requestEmail(request: RequestForEmail, dashboard?: string): Email {
  const country = countryName(request.country);
  const wants = [request.catalog && "premium catalog", request.samples && "samples"].filter(Boolean);
  const from = [request.name, request.company, country].filter(Boolean).join(", ");
  const subject = `Request no. ${request.id} from ${from}${wants.length ? ` (${wants.join(" and ")})` : ""}`;

  // Only what the visitor filled in.
  const rows = (
    [
      ["Name", request.name],
      ["Email", request.email],
      ["Phone", request.phone],
      ["Company", request.company],
      ["Country", country],
      ["Language", languageName(request.locale)],
      ["Premium catalog", request.catalog ? "Yes, please send it" : "No"],
      ["Stones", request.stones.join(", ")],
      ["Samples", request.samples ? "Yes, 10 × 10 cm samples" : "No"],
      ["Format", formatName(request.format)],
      ["Finish", request.finish],
      ["Quantity", request.quantity === null ? "" : `${request.quantity} ${unitName(request.unit)}`],
      ["Destination", request.destination],
      ["Needed by", request.neededBy],
      ["Notes", request.notes],
    ] as [string, string | null][]
  ).filter((row): row is [string, string] => Boolean(row[1]));

  const answer = `Answer this email to write to ${request.name}.`;
  const cell = "padding:10px 16px 10px 0;border-bottom:1px solid #e2dbd0;vertical-align:top";
  return {
    subject: subject.replace(/\s+/g, " ").slice(0, 200),
    text: [
      "A new request from the website.",
      rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
      answer,
      dashboard && `Open it in the dashboard: ${dashboard}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#151413;max-width:600px">
<h1 style="font-size:20px;margin:0 0 16px">New request from the website</h1>
<table style="border-collapse:collapse;width:100%">
${rows
  .map(
    ([label, value]) =>
      `<tr><td style="${cell};color:#7a6a58;white-space:nowrap">${label}</td><td dir="auto" style="${cell};white-space:pre-line">${escape(value)}</td></tr>`,
  )
  .join("\n")}
</table>
<p style="margin:20px 0 0">${escape(answer)}</p>
${dashboard ? `<p style="margin:8px 0 0"><a href="${escape(dashboard)}" style="color:#8c3a2b">Open it in the dashboard</a></p>` : ""}
</div>`,
  };
}
