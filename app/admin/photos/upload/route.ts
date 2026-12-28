import { z } from "zod";
import { MAX_UPLOAD_BYTES, PhotoError } from "@/lib/admin/photos";
import { savePhoto } from "@/lib/admin/photo-targets";
import { isAdmin } from "@/lib/admin/session";
import { refreshWebsite } from "@/lib/admin/website";
import { isStorageReady } from "@/lib/storage";

// POST /admin/photos/upload: one photo and where it goes. A Route Handler and not a Server
// Action, because Server Actions accept 1 MB at most.

const schema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("stone"), id: z.coerce.number().int().positive() }),
  z.object({ kind: z.literal("project"), id: z.coerce.number().int().positive() }),
  z.object({ kind: z.literal("site"), key: z.string().max(100) }),
]);

const answer = (status: number, error?: string) => Response.json({ error }, { status });

// Server Actions check this by themselves: the request must come from our own pages.
function isFromThisSite(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return Boolean(origin && host && URL.canParse(origin) && new URL(origin).host === host);
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return answer(401, "You are logged out. Log in again in another tab, then retry.");
  if (!isFromThisSite(request)) return answer(403, "Not allowed.");
  if (!isStorageReady()) return answer(503, "The photo storage is not connected yet.");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES) {
    return answer(413, "This file is too large. Use a photo under 12 MB.");
  }

  try {
    const form = await request.formData().catch(() => new FormData());
    const file = form.get("file");
    const target = schema.safeParse({
      kind: form.get("kind"),
      id: form.get("id") ?? undefined,
      key: form.get("key") ?? undefined,
    });
    if (!(file instanceof File) || !target.success) return answer(400, "No photo was sent.");
    if (file.size > MAX_UPLOAD_BYTES) return answer(413, "This file is too large. Use a photo under 12 MB.");

    await savePhoto(target.data, await file.arrayBuffer());
  } catch (error) {
    if (error instanceof PhotoError) return answer(422, error.message);
    console.error("Photo not saved:", error);
    return answer(500, "The photo was not saved. Check your connection and try again.");
  }

  refreshWebsite();
  return answer(200);
}
