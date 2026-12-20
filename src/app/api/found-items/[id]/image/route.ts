import { readFile } from "node:fs/promises";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { resolveUploadPath } from "@/lib/uploads";

export const dynamic = "force-dynamic";

const MIME_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getSession();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { id } = await params;
  const item = await prisma.foundItem.findUnique({
    where: { id },
    select: { imageUrl: true, imageData: true, imageMimeType: true },
  });
  if (!item?.imageUrl || !item.imageUrl.startsWith(`found-items/${id}/`)) {
    return new Response("Not found", { status: 404 });
  }

  const extension = item.imageUrl.slice(item.imageUrl.lastIndexOf(".") + 1).toLowerCase();
  const storedMime = item.imageMimeType && Object.values(MIME_TYPES).includes(item.imageMimeType)
    ? item.imageMimeType
    : null;

  let bytes: Uint8Array<ArrayBuffer> | null = null;
  let mimeType: string | null = null;

  if (item.imageData && storedMime) {
    bytes = new Uint8Array(item.imageData);
    mimeType = storedMime;
  } else {
    const filePath = resolveUploadPath(item.imageUrl);
    const diskMime = MIME_TYPES[extension];
    if (filePath && diskMime) {
      try {
        bytes = new Uint8Array(await readFile(filePath));
        mimeType = diskMime;
      } catch {
        bytes = null;
      }
    }
  }

  if (!bytes || !mimeType) return new Response("Not found", { status: 404 });

  return new Response(bytes, {
    headers: {
      "Content-Type": mimeType,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
