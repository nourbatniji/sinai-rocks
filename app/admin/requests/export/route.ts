import { toCsv } from "@/lib/admin/csv";
import { getRequestTable } from "@/lib/admin/requests";

// GET /admin/requests/export: every quote request as a file. Sends a visitor who is
// not logged in to the login page (requireAdmin, inside getRequestTable).
export async function GET() {
  const csv = toCsv(await getRequestTable());
  const today = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sinai-rock-requests-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
