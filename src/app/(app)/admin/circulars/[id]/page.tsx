import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, History, Pencil } from "lucide-react";

import { CircularDetailContent } from "@/components/circulars/circular-detail-content";
import { DeleteCircularButton } from "@/components/circulars/delete-circular-button";
import { circularDisplayTitle } from "@/lib/circulars";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

export default async function AdminCircularDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN");
  const { id } = await params;

  const circular = await prisma.circular.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      message: true,
      status: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
      createdBy: { select: { name: true } },
      attachments: {
        select: { id: true, fileName: true, fileUrl: true, fileType: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!circular) notFound();

  const title = circularDisplayTitle(circular.title);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/circulars"
          className="inline-flex min-h-11 items-center gap-2 text-[13px] font-medium text-forest underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-forest"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Back to circular management
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/circulars/${circular.id}/edit`}
            className="inline-flex h-10 items-center gap-1.5 rounded-[14px] border border-line bg-paper px-3 text-[12px] font-medium text-forest transition-colors duration-150 hover:bg-sage/40"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden />
            Edit
          </Link>
          <Link
            href={`/admin/circulars/history?circularId=${circular.id}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-[14px] border border-line bg-paper px-3 text-[12px] font-medium text-forest transition-colors duration-150 hover:bg-sage/40"
          >
            <History className="h-3.5 w-3.5" aria-hidden />
            History
          </Link>
          <DeleteCircularButton id={circular.id} title={title} />
        </div>
      </div>

      <CircularDetailContent circular={circular} admin />
    </div>
  );
}
