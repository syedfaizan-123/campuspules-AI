import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { PageHeading } from "@/components/dashboard/page-heading";
import { FoundItemForm, type FoundItemPrefill } from "@/components/lost-found/found-item-form";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function FoundItemPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser();
  const params = await searchParams;
  const lostItemId = typeof params.lostItemId === "string" ? params.lostItemId : null;

  let lostItem: FoundItemPrefill | null = null;
  let returnedLostItemName: string | null = null;
  if (lostItemId) {
    const row = await prisma.lostItem.findUnique({
      where: { id: lostItemId },
      select: {
        id: true,
        name: true,
        category: true,
        description: true,
        color: true,
        brand: true,
        status: true,
      },
    });
    if (row?.status === "RETURNED") {
      returnedLostItemName = row.name;
    } else if (row) {
      lostItem = {
        id: row.id,
        name: row.name,
        category: row.category,
        description: row.description,
        color: row.color,
        brand: row.brand,
      };
    }
  }

  return (
    <div className="max-w-3xl space-y-8">
      <Link
        href="/lost-found"
        className="inline-flex min-h-11 items-center gap-2 text-[13px] font-medium text-forest underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Back to lost &amp; found
      </Link>

      <PageHeading
        eyebrow="Lost & found"
        title="Report a found item"
        description="Share the found item's details so the college administrator can help return it to its owner."
        aside={<Badge tone="info">Sent to admin</Badge>}
      />

      {returnedLostItemName ? (
        <div className="border border-line bg-ivory px-4 py-3 text-[12px] leading-relaxed text-ink-soft">
          <span className="font-semibold text-forest">{returnedLostItemName}</span> has already
          been returned to its owner. You can still report a different found item below.
        </div>
      ) : null}

      {lostItem ? (
        <div className="border border-line bg-sage/30 px-4 py-3 text-[12px] leading-relaxed text-ink-soft">
          Reporting a found item for the lost report{" "}
          <span className="font-semibold text-forest">{lostItem.name}</span>
          {lostItem.description ? ` — ${lostItem.description}` : ""}
        </div>
      ) : null}

      <section className="border border-line bg-paper p-4 sm:p-6" aria-label="Found item form">
        <FoundItemForm lostItem={lostItem} />
      </section>
    </div>
  );
}
