// Uploaded photos are kept in the photo storage and shown at /photos/<key>
// (app/photos/[key]/route.ts). A key is never used twice, so a photo can be cached for good.

export const photoUrl = (key: string) => `/photos/${key}`;

export const isPhotoKey = (key: string) => /^[a-z0-9-]{1,120}\.webp$/.test(key);

// What to load with a row that has a photo.
export const PHOTO_KEY = { select: { key: true } } as const;
