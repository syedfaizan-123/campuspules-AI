import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, PackageSearch } from "lucide-react";

import { PageHeading } from "@/components/dashboard/page-heading";
import { HandoverForm } from "@/components/lost-found/handover-form";
import { Badge, statusTone } from "@/components/ui/badge";
import { itemCategoryLabel, itemStatusLabel } from "@/lib/lost-found";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

function localDateTimeInputValue(date = new Date()) {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

export default async function HandoverPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireRole("ADMIN");
  const { id } = await params;

  const item = await prisma.foundItem.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      category: true,
      status: true,
      matches: {
        orderBy: { score: "desc" },
        select: {
          lostItem: {
            select: {
              id: true,
              name: true,
              ownerName: true,
              status: true,
              user: {
                select: {
                  name: true,
                  department: { select: { name: true } },
                },
              },
            },
          },
        },
      },
      recoveries: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { id: true },
      },
    },
  });
  if (!item) notFound();
  if (item.status === "RETURNED" || item.recoveries.length > 0) {
    redirect(`/lost-found/found-reports/${item.id}`);
  }

  const lostReports = item.matches
    .map((match) => match.lostItem)
    .filter((lost) => lost.status !== "RETURNED")
    .map((lost) => ({
      id: lost.id,
      name: lost.name,
      ownerName: lost.ownerName ?? lost.user.name,
      ownerDepartment: lost.user.department?.name ?? null,
    }));

  return (
    <div className="max-w-3xl space-y-8">
      <Link
        href={`/lost-found/found-reports/${item.id}`}
        className="inline-flex min-h-11 items-center gap-2 text-[13px] font-medium text-forest underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Back to found report
      </Link>

      <PageHeading
        eyebrow="Lost & found · Handover"
        title="Confirm Handover"
        description="Record the physical return of this found item to its rightful owner. The original reports stay on record."
        aside={<Badge tone={statusTone(item.status)}>{itemStatusLabel(item.status)}</Badge>}
      />

      <section
        aria-label="Handover confirmation form"
        className="border border-line bg-paper p-4 sm:p-6"
      >
        <div className="mb-5 flex items-start gap-3 border-b border-line pb-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] border border-line bg-sage/30">
            <PackageSearch className="h-5 w-5 text-forest/80" strokeWidth={1.4} aria-hidden />
          </span>
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
              {itemCategoryLabel(item.category)}
            </p>
            <p className="mt-1 text-[15px] font-semibold tracking-tight text-forest">
              {item.name}
            </p>
          </div>
        </div>

        <HandoverForm
          foundItem={{
            id: item.id,
            name: item.name,
            categoryLabel: itemCategoryLabel(item.category),
          }}
          lostReports={lostReports}
          adminName={admin.name}
          defaultHandoverAt={localDateTimeInputValue()}
        />
      </section>
    </div>
  );
}
