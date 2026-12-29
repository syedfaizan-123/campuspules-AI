import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { CircularDetailContent } from "@/components/circulars/circular-detail-content";
import { CircularReadMarker } from "@/components/circulars/circular-read-marker";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

export default async function StudentCircularDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole("STUDENT");
  const { id } = await params;

  const circular = await prisma.circular.findFirst({
    where: { id, status: "PUBLISHED" },
    select: {
      id: true,
      title: true,
      message: true,
      status: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
      attachments: {
        select: { id: true, fileName: true, fileUrl: true, fileType: true },
        orderBy: { createdAt: "asc" },
      },
      reads: {
        where: { studentId: user.id },
        select: { isRead: true },
        take: 1,
      },
    },
  });
  if (!circular) notFound();

  const read = circular.reads.some((entry) => entry.isRead);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/circulars"
        className="inline-flex min-h-11 items-center gap-2 text-[13px] font-medium text-forest underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Back to circulars
      </Link>

      <CircularDetailContent circular={circular} read={read} />
      <CircularReadMarker circularId={circular.id} />
    </div>
  );
}
