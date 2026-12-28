import Image from "next/image";
import type { Photo } from "@/lib/admin/photos";
import { isStorageReady } from "@/lib/storage";

export function StorageHint() {
  return isStorageReady() ? null : (
    <p className="admin-notice warn">
      Uploading is off until the photo storage is connected. See “Photos” in README.md.
    </p>
  );
}

export function PhotoFrame({ src }: { src: string | null }) {
  return (
    <div className="admin-photo-frame">
      {src ? <Image src={src} alt="" fill sizes="320px" /> : <span>No photo</span>}
    </div>
  );
}

// The size of an uploaded photo, and whether it is large enough to look sharp.
export function PhotoSize({ photo, width }: { photo: Photo; width: number }) {
  const small = photo.width < width;
  return (
    <p className={small ? "admin-error" : "admin-hint"}>
      {photo.width} × {photo.height} pixels
      {small && `. It may look soft: use a photo at least ${width} pixels wide.`}
    </p>
  );
}
