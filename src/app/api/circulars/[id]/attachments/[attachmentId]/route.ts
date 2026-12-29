import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; attachmentId: string }> },
) {
  const user = await getSession();
  if (!user) return new Response("Unauthorized", { status: 401 });
  if (user.role !== "ADMIN" && user.role !== "STUDENT") {
    return new Response("Forbidden", { status: 403 });
  }

  const { id, attachmentId } = await params;
  const attachment = await prisma.circularAttachment.findUnique({
    where: { id: attachmentId },
    select: {
      circularId: true,
      fileType: true,
      data: true,
      circular: { select: { status: true } },
    },
  });

  if (!attachment || attachment.circularId !== id) {
    return new Response("Not found", { status: 404 });
  }
  if (user.role === "STUDENT" && attachment.circular.status !== "PUBLISHED") {
    return new Response("Not found", { status: 404 });
  }
  if (!ALLOWED_TYPES.has(attachment.fileType)) {
    return new Response("Not found", { status: 404 });
  }

  const bytes: Uint8Array<ArrayBuffer> = new Uint8Array(attachment.data);
  return new Response(bytes, {
    headers: {
      "Content-Type": attachment.fileType,
      "Content-Length": String(bytes.byteLength),
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
