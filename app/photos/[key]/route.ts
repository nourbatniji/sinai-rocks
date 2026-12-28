import { isPhotoKey } from "@/lib/photos";
import { isStorageReady, readFile } from "@/lib/storage";

// GET /photos/<key>: an uploaded photo at its full size. Pages do not send this one to
// visitors: next/image makes a smaller copy for each screen from it.
export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const notFound = () =>
    new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  if (!isPhotoKey(key) || !isStorageReady()) return notFound();

  try {
    const file = await readFile(key);
    if (!file) return notFound();
    return new Response(file, {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error(error);
    return new Response("Not available", { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
