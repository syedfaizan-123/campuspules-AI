import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { CircularForm } from "@/components/circulars/circular-form";
import { PageHeading } from "@/components/dashboard/page-heading";
import { Badge } from "@/components/ui/badge";
import { circularStatusLabel } from "@/lib/circulars";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

export default async function EditCircularPage({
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
      attachments: {
        select: { id: true, fileName: true, fileUrl: true, fileType: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!circular) notFound();

  const published = circular.status === "PUBLISHED";

  return (
    <div className="space-y-8">
      <Link
        href="/admin/circulars"
        className="inline-flex min-h-11 items-center gap-2 text-[13px] font-medium text-forest underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Back to circular management
      </Link>

      <PageHeading
        eyebrow="Campus operations"
        title={published ? "Edit published circular" : "Edit draft circular"}
        description={
          published
            ? "Changes to a published circular appear immediately on student dashboards. Students are not notified again."
            : "Edit the draft, remove or add images, save it again, or publish it when it is ready for students."
        }
        aside={<Badge tone={published ? "success" : "warning"}>{circularStatusLabel(circular.status)}</Badge>}
      />

      <section className="border border-line bg-paper p-4 sm:p-6" aria-label="Edit circular form">
        <CircularForm initial={circular} />
      </section>
    </div>
  );
}
