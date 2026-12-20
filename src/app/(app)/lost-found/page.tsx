import Link from "next/link";
import { CheckCircle2, CirclePlus } from "lucide-react";

import { LostFoundBrowser } from "@/components/dashboard/lost-found-browser";
import { PageHeading } from "@/components/dashboard/page-heading";
import type { LostItemView } from "@/lib/lost-found";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function LostFoundPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireUser();
  const search = await searchParams;

  const rows = await prisma.lostItem.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      category: true,
      description: true,
      imageUrl: true,
      lastSeenLocation: true,
      ownerName: true,
      dateLost: true,
      status: true,
      createdAt: true,
      user: { select: { name: true } },
    },
  });
  const items: LostItemView[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    imageUrl: row.imageUrl,
    lastSeenLocation: row.lastSeenLocation,
    ownerName: row.ownerName ?? row.user.name,
    dateLost: row.dateLost,
    status: row.status,
    createdAt: row.createdAt,
  }));

  const posted = search.posted === "1";

  return (
    <div className="space-y-8">
      {posted ? (
        <div
          role="status"
          className="cp-rise flex items-start gap-3 border border-forest/30 bg-sage/40 px-4 py-3"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden />
          <div>
            <p className="text-[13px] font-semibold text-forest">Lost item posted</p>
            <p className="mt-0.5 text-[12px] text-ink-soft">
              Your item is now in the live lost &amp; found list.
            </p>
          </div>
        </div>
      ) : null}

      <PageHeading
        eyebrow="Lost & found"
        title="Lost items"
        description="Every lost item posted by the campus community, read live from the database. Search by name, category, place or owner."
        aside={
          <Link
            href="/lost-found/new"
            className="inline-flex h-11 items-center gap-2 rounded-[14px] bg-forest px-4 text-sm font-medium text-paper transition-colors duration-150 hover:bg-forest/90"
          >
            <CirclePlus className="h-4 w-4" aria-hidden />
            Post a lost item
          </Link>
        }
      />

      <LostFoundBrowser items={items} />
    </div>
  );
}
