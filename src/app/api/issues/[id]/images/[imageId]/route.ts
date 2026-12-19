import { readFile } from "node:fs/promises";

import { getIssueForUser } from "@/lib/issues";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { resolveUploadPath } from "@/lib/uploads";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; imageId: string }> },
) {
  const user = await getSession();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { id, imageId } = await params;
  const issue = await getIssueForUser(id, user);
  if (!issue) return new Response("Not found", { status: 404 });

  const image = await prisma.issueImage.findFirst({
    where: { id: imageId, issueId: id },
    select: { url: true, mimeType: true, data: true },
  });
  if (!image) return new Response("Not found", { status: 404 });

  let bytes: Uint8Array<ArrayBuffer> | null = image.data ? new Uint8Array(image.data) : null;
  if (!bytes) {
    const filePath = resolveUploadPath(image.url);
    if (!filePath) return new Response("Not found", { status: 404 });
    try {
      bytes = new Uint8Array(await readFile(filePath));
    } catch {
      return new Response("Not found", { status: 404 });
    }
  }

  return new Response(bytes, {
    headers: {
      "Content-Type": image.mimeType,
      "Content-Length": String(bytes.byteLength),
      // Role-scoped images must not linger in a shared browser cache after sign-out.
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
