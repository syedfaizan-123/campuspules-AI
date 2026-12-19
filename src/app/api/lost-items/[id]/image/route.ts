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
  const item = await prisma.lostItem.findUnique({
    where: { id },
    select: { imageUrl: true },
  });
  if (!item?.imageUrl || !item.imageUrl.startsWith(`lost-items/${id}/`)) {
    return new Response("Not found", { status: 404 });
  }

  const filePath = resolveUploadPath(item.imageUrl);
  if (!filePath) return new Response("Not found", { status: 404 });

  const extension = item.imageUrl.slice(item.imageUrl.lastIndexOf(".") + 1).toLowerCase();
  const mimeType = MIME_TYPES[extension];
  if (!mimeType) return new Response("Not found", { status: 404 });

  try {
    const file = await readFile(filePath);
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": mimeType,
        "Content-Length": String(file.byteLength),
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
