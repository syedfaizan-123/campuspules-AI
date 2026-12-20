"use client";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
// Keep each photo well below Vercel's 4.5 MB request/response body limit, even with 4 photos.
const TARGET_BYTES = 700 * 1024;
const ATTEMPTS = [
  { edge: 1600, quality: 0.82 },
  { edge: 1600, quality: 0.68 },
  { edge: 1280, quality: 0.72 },
  { edge: 1080, quality: 0.62 },
  { edge: 900, quality: 0.55 },
  { edge: 720, quality: 0.5 },
];

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("The selected photo could not be read."));
    };
    image.src = url;
  });
}

function canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("The selected photo could not be prepared.")),
      "image/jpeg",
      quality,
    );
  });
}

export async function preparePhotoForUpload(file: File): Promise<File> {
  if (file.size <= TARGET_BYTES && ALLOWED_TYPES.has(file.type)) return file;

  const image = await loadImage(file);
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  if (!width || !height) throw new Error("The selected photo could not be read.");

  let blob: Blob | null = null;
  for (const attempt of ATTEMPTS) {
    const scale = Math.min(1, attempt.edge / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser could not prepare the photo.");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    blob = await canvasToJpeg(canvas, attempt.quality);
    if (blob.size <= TARGET_BYTES) break;
  }
  if (!blob) throw new Error("The selected photo could not be prepared.");

  const base = (file.name.replace(/\.[^.]+$/, "") || "photo").slice(0, 80);
  return new File([blob], `${base}.jpg`, { type: "image/jpeg", lastModified: Date.now() });
}
