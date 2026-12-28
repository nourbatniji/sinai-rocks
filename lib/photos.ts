import { isStorageReady } from "@/lib/storage";

// Uploaded photos are kept in the photo storage and shown at /photos/<key>
// (app/photos/[key]/route.ts). A key is never used twice, so a photo can be cached for good.

export const photoUrl = (key: string) => `/photos/${key}`;

// The address of an uploaded photo for the website. On a computer without the photo storage's
// settings there is none, so the site shows the photo from public/img instead of an empty box.
export const uploadedPhoto = (image: { key: string } | null | undefined) =>
  image && isStorageReady() ? photoUrl(image.key) : null;

export const isPhotoKey = (key: string) => /^[a-z0-9-]{1,120}\.webp$/.test(key);

// What to load with a row that has a photo.
export const PHOTO_KEY = { select: { key: true } } as const;
