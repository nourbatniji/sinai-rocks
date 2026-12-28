import "server-only";
import { countryName, formatName, unitName } from "@/lib/admin/labels";
import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";
import { pickText } from "@/lib/translations";

export type RequestStatus = "NEW" | "DONE";
type Filter = RequestStatus | "ALL";

const where = (status: Filter) => (status === "ALL" ? {} : { status });
const stoneNames = (stones: unknown) => (stones as { name: string }[]).map((stone) => stone.name);

export type RequestRow = {
  id: number;
  createdAt: Date;
  name: string;
  company: string | null;
  country: string;
  stones: string[];
  samples: boolean;
  catalog: boolean;
  emailFailed: boolean;
  done: boolean;
};

// One page of requests, the newest first.
export async function getRequests({
  status,
  page,
  perPage,
}: {
  status: Filter;
  page: number;
  perPage: number;
}) {
  await requireAdmin();

  const [rows, total] = await Promise.all([
    db.request.findMany({
      where: where(status),
      orderBy: { id: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      select: {
        id: true,
        createdAt: true,
        name: true,
        company: true,
        country: true,
        stones: true,
        samples: true,
        catalog: true,
        emailStatus: true,
        status: true,
      },
    }),
    db.request.count({ where: where(status) }),
  ]);

  const requests: RequestRow[] = rows.map(({ status: saved, emailStatus, ...row }) => ({
    ...row,
    country: countryName(row.country),
    stones: stoneNames(row.stones),
    emailFailed: emailStatus === "FAILED",
    done: saved === "DONE",
  }));
  return { requests, total, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getRequest(id: number) {
  await requireAdmin();

  const row = await db.request.findUnique({ where: { id } });
  if (!row) return null;

  const finish = row.finish
    ? await db.finish.findUnique({ where: { slug: row.finish }, select: { name: true } })
    : null;
  return {
    ...row,
    stones: stoneNames(row.stones),
    country: countryName(row.country),
    format: formatName(row.format),
    finish: finish ? pickText(finish.name, "en") : row.finish,
    quantity: row.quantity === null ? "" : `${row.quantity} ${unitName(row.unit)}`,
    done: row.status === "DONE",
  };
}

// Every request, for the download.
export async function getRequestTable() {
  await requireAdmin();

  const rows = await db.request.findMany({ orderBy: { id: "desc" } });
  return [
    [
      "Number",
      "Date",
      "Status",
      "Name",
      "Company",
      "Email",
      "Phone",
      "Country",
      "Stones",
      "Samples",
      "Catalog",
      "Format",
      "Finish",
      "Quantity",
      "Unit",
      "Destination",
      "Needed by",
      "Notes",
      "Language",
    ],
    ...rows.map((row) => [
      row.id,
      row.createdAt.toISOString().slice(0, 16).replace("T", " "),
      row.status === "DONE" ? "Done" : "New",
      row.name,
      row.company,
      row.email,
      row.phone,
      countryName(row.country),
      stoneNames(row.stones).join("; "),
      row.samples ? "Yes" : "No",
      row.catalog ? "Yes" : "No",
      formatName(row.format),
      row.finish,
      row.quantity,
      unitName(row.unit),
      row.destination,
      row.neededBy,
      row.notes,
      row.locale,
    ]),
  ];
}
