"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { saveError } from "@/lib/admin/errors";
import type { FormState } from "@/lib/admin/forms";
import type { RequestStatus } from "@/lib/admin/requests";
import { requireAdmin } from "@/lib/admin/session";
import { db } from "@/lib/db";

// Requests are not on the website, so only the dashboard is refreshed.

export async function setRequestStatus(id: number, status: RequestStatus) {
  await requireAdmin();
  await db.request.update({
    where: { id },
    data: { status: status === "DONE" ? "DONE" : "NEW" },
  });
  revalidatePath("/admin", "layout");
}

export async function deleteRequest(id: number): Promise<FormState> {
  await requireAdmin();

  try {
    await db.request.delete({ where: { id } });
  } catch (error) {
    return saveError(error);
  }

  revalidatePath("/admin", "layout");
  redirect("/admin/requests?done=deleted");
}
