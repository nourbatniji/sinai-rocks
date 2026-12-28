import "server-only";
import { revalidatePath } from "next/cache";

// The website keeps every page after its first visit. After a change in the dashboard
// they are all thrown away, and each is built again, with the new data, on its next visit.
export function refreshWebsite() {
  revalidatePath("/", "layout");
}
