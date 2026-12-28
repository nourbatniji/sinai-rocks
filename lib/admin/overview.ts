import "server-only";
import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";

// The numbers on the dashboard's first page.
export async function getOverview() {
  await requireAdmin();

  const [newRequests, stones, finishes, projects] = await Promise.all([
    db.request.count({ where: { status: "NEW" } }),
    db.stone.count(),
    db.finish.count(),
    db.project.count(),
  ]);

  return { newRequests, stones, finishes, projects };
}
