// Makes a large photo smaller in the browser, before it is sent. Photos from a camera are often
// 10 MB and more, which is slow to send and more than many hosts accept.

const LONGEST_SIDE = 3000;
const LARGEST_BYTES = 4_000_000;
const SENT_AS_THEY_ARE = ["image/jpeg", "image/png", "image/webp"];

export async function shrinkPhoto(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file); // fails when it is not a photo
  const scale = Math.min(1, LONGEST_SIDE / Math.max(picture.width, picture.height));
  if (scale === 1 && file.size <= LARGEST_BYTES && SENT_AS_THEY_ARE.includes(file.type)) return file;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  context.fillStyle = "#fff"; // behind a see-through PNG, because JPEG has no transparency
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();

  for (const quality of [0.95, 0.9, 0.8, 0.7]) {
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && (blob.size <= LARGEST_BYTES || quality === 0.7)) return blob;
  }
  throw new Error("The browser could not make the photo smaller.");
}
