import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_REPORT_IMAGES = 4;
export const MAX_COMPLETION_IMAGES = 3;

const ROOT = path.join(process.cwd(), "uploads");
const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;
type Mime = keyof typeof EXTENSIONS;

export type PreparedImage = {
  buffer: Buffer;
  mimeType: Mime;
  ext: string;
  size: number;
  originalName: string;
};

export type StoredImage = { storageKey: string; mimeType: Mime; size: number };

export class UploadError extends Error {}

function detectMime(buffer: Buffer): Mime | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return "image/png";
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

// File type is decided by the bytes, never by the browser-supplied MIME type.
export async function prepareImages(files: File[], max: number): Promise<PreparedImage[]> {
  if (files.length > max) throw new UploadError(`Attach at most ${max} photos.`);
  const prepared: PreparedImage[] = [];

  for (const file of files) {
    if (file.size === 0) continue;
    if (file.size > MAX_IMAGE_BYTES) {
      throw new UploadError("Each photo must be 5 MB or smaller.");
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const mimeType = detectMime(buffer);
    if (!mimeType) throw new UploadError("Photos must be JPG, PNG or WebP.");
    prepared.push({
      buffer,
      mimeType,
      ext: EXTENSIONS[mimeType],
      size: buffer.length,
      originalName: file.name.slice(0, 120),
    });
  }

  return prepared;
}

async function storeImage(folder: string, keyPrefix: string, image: PreparedImage): Promise<StoredImage> {
  const dir = path.join(ROOT, folder);
  await mkdir(dir, { recursive: true });

  const name = `${randomUUID()}.${image.ext}`;
  await writeFile(path.join(dir, name), image.buffer, { flag: "wx" });
  return {
    storageKey: `${keyPrefix}/${name}`,
    mimeType: image.mimeType,
    size: image.size,
  };
}

export async function storeImages(issueId: string, images: PreparedImage[]): Promise<StoredImage[]> {
  if (images.length === 0) return [];
  const stored: StoredImage[] = [];
  for (const image of images) {
    stored.push(await storeImage(`issues/${issueId}`, `issues/${issueId}`, image));
  }
  return stored;
}

export async function storeLostItemImage(lostItemId: string, image: PreparedImage): Promise<StoredImage> {
  return storeImage(`lost-items/${lostItemId}`, `lost-items/${lostItemId}`, image);
}

export async function removeIssueUploads(issueId: string) {
  await rm(path.join(ROOT, "issues", issueId), { recursive: true, force: true });
}

export async function removeStoredImages(images: StoredImage[]) {
  await Promise.all(
    images.map(async (image) => {
      const resolved = path.resolve(ROOT, image.storageKey);
      if (!resolved.startsWith(path.resolve(ROOT) + path.sep)) return;
      await rm(resolved, { force: true });
    }),
  );
}

export function resolveUploadPath(storageKey: string) {
  // Issue and lost-item ids are cuids and stored files use UUID names, so accept both shapes.
  if (!/^(issues|lost-items)\/[A-Za-z0-9_-]{10,64}\/[A-Za-z0-9_-]{10,64}\.(jpg|png|webp)$/.test(storageKey)) {
    return null;
  }
  const resolved = path.resolve(ROOT, storageKey);
  return resolved.startsWith(path.resolve(ROOT) + path.sep) ? resolved : null;
}
