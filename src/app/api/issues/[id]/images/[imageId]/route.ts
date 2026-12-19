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
    select: { url: true, mimeType: true },
  });
  if (!image) return new Response("Not found", { status: 404 });

  const filePath = resolveUploadPath(image.url);
  if (!filePath) return new Response("Not found", { status: 404 });

  try {
    const file = await readFile(filePath);
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": image.mimeType,
        "Content-Length": String(file.byteLength),
        // Role-scoped images must not linger in a shared browser cache after sign-out.
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
