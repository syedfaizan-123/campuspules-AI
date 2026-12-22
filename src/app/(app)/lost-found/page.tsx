import Link from "next/link";
import { CheckCircle2, CirclePlus, PackageSearch } from "lucide-react";

import { LostFoundBrowser } from "@/components/dashboard/lost-found-browser";
import { PageHeading } from "@/components/dashboard/page-heading";
import { Badge, statusTone } from "@/components/ui/badge";
import { formatDate, formatDateTime } from "@/lib/format";
import { returnDetailFor } from "@/lib/handover";
import {
  foundItemImageSrc,
  itemCategoryLabel,
  itemStatusLabel,
  type FoundItemView,
  type LostItemView,
} from "@/lib/lost-found";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function LostFoundPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const search = await searchParams;
  const isAdmin = user.role === "ADMIN";

  const [rows, foundRows] = await Promise.all([
    prisma.lostItem.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        userId: true,
        name: true,
        category: true,
        description: true,
        color: true,
        brand: true,
        imageUrl: true,
        lastSeenLocation: true,
        ownerName: true,
        ownerPhone: true,
        dateLost: true,
        status: true,
        createdAt: true,
        user: { select: { name: true } },
        recoveries: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
          },
        },
      },
    }),
    isAdmin
      ? prisma.foundItem.findMany({
          orderBy: { createdAt: "desc" },
          take: 60,
          select: {
            id: true,
            name: true,
            category: true,
            description: true,
            color: true,
            brand: true,
            imageUrl: true,
            foundLocation: true,
            dateFound: true,
            currentlyKeptAt: true,
            status: true,
            createdAt: true,
            user: { select: { name: true } },
            recoveries: {
              orderBy: { createdAt: "desc" },
              take: 1,
              select: {
                returnMethod: true,
                recoveredAt: true,
                departmentName: true,
                note: true,
                returnedToUserId: true,
                returnedToUser: { select: { name: true } },
                confirmedBy: { select: { name: true } },
              },
            },
          },
        })
      : Promise.resolve([]),
  ]);

  const returnIds = rows
    .filter((row) => isAdmin || row.userId === user.id)
    .map((row) => row.recoveries[0]?.id)
    .filter((id): id is string => Boolean(id));
  const returnRecords = returnIds.length
    ? await prisma.itemRecovery.findMany({
        where: { id: { in: returnIds } },
        select: {
          id: true,
          returnMethod: true,
          recoveredAt: true,
          departmentName: true,
          note: true,
          returnedToUserId: true,
          returnedToUser: { select: { name: true } },
          confirmedBy: { select: { name: true } },
        },
      })
    : [];
  const returnsById = new Map(returnRecords.map((record) => [record.id, record]));

  const items: LostItemView[] = rows.map((row) => {
    const recovery = row.recoveries[0];
    return {
      id: row.id,
      ownerId: row.userId,
      name: row.name,
      category: row.category,
      description: row.description,
      color: row.color,
      brand: row.brand,
      imageUrl: row.imageUrl,
      lastSeenLocation: row.lastSeenLocation,
      ownerName: row.ownerName ?? row.user.name,
      ownerPhone: row.status === "RETURNED" ? null : row.ownerPhone,
      dateLost: row.dateLost,
      status: row.status,
      createdAt: row.createdAt,
      returnDetail: recovery
        ? returnDetailFor(user, returnsById.get(recovery.id))
        : null,
    };
  });

  const foundItems: FoundItemView[] = foundRows.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    color: row.color,
    brand: row.brand,
    imageUrl: row.imageUrl,
    foundLocation: row.foundLocation,
    dateFound: row.dateFound,
    currentlyKeptAt: row.currentlyKeptAt,
    status: row.status,
    createdAt: row.createdAt,
    finderName: row.user.name,
    returnDetail: returnDetailFor(user, row.recoveries[0]),
  }));

  const posted = search.posted === "1";
  const found = search.found === "1";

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
              Your item is now in the live lost &amp; found list. Your phone number is shown so a
              finder can call you directly.
            </p>
          </div>
        </div>
      ) : null}

      {found ? (
        <div
          role="status"
          className="cp-rise flex items-start gap-3 border border-forest/30 bg-sage/40 px-4 py-3"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden />
          <div>
            <p className="text-[13px] font-semibold text-forest">Found item reported</p>
            <p className="mt-0.5 text-[12px] text-ink-soft">
              The college administrator has been notified and can help return it to its owner.
            </p>
          </div>
        </div>
      ) : null}

      <PageHeading
        eyebrow="Lost & found"
        title="Lost items"
        description="Every lost item posted by the campus community, read live from the database. Search by name, category, place or owner."
        aside={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/lost-found/found"
              className="inline-flex h-11 items-center gap-2 rounded-[14px] border border-line bg-paper px-4 text-sm font-medium text-forest transition-colors duration-150 hover:bg-ivory"
            >
              <PackageSearch className="h-4 w-4" aria-hidden />
              Report a found item
            </Link>
            <Link
              href="/lost-found/new"
              className="inline-flex h-11 items-center gap-2 rounded-[14px] bg-forest px-4 text-sm font-medium text-paper transition-colors duration-150 hover:bg-forest/90"
            >
              <CirclePlus className="h-4 w-4" aria-hidden />
              Post a lost item
            </Link>
          </div>
        }
      />

      <LostFoundBrowser items={items} currentUserId={user.id} isAdmin={isAdmin} />

      {isAdmin ? (
        <section
          aria-labelledby="found-reports"
          className="space-y-4 border-t border-line pt-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">
                Admin view
              </p>
              <h2
                id="found-reports"
                className="mt-1 text-[18px] font-semibold tracking-tight text-forest"
              >
                Found item reports
              </h2>
              <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
                Reports submitted by finders. Finder phone numbers are never collected or shown.
              </p>
            </div>
            <span className="rounded-[12px] border border-line bg-paper px-2 py-0.5 font-mono text-[11px] tabular-nums text-ink-soft">
              {foundItems.length} reports
            </span>
          </div>

          {foundItems.length === 0 ? (
            <div className="border border-dashed border-line bg-paper px-4 py-8 text-center">
              <PackageSearch className="mx-auto h-5 w-5 text-moss" aria-hidden />
              <p className="mt-2 text-[13px] font-medium text-forest">No found item reports yet</p>
              <p className="mt-0.5 text-[12px] text-ink-soft">
                Reports submitted from a lost item or the button above will appear here.
              </p>
            </div>
          ) : (
            <div className="border-y border-line px-1">
              {foundItems.map((item) => {
                const src = foundItemImageSrc(item);
                const adminHandover =
                  item.returnDetail?.method === "ADMIN_HANDOVER" ? item.returnDetail : null;
                const ownerConfirmation =
                  item.returnDetail?.method === "OWNER_CONFIRMATION" ? item.returnDetail : null;
                return (
                  <article key={item.id} className="flex gap-4 border-t border-line py-4 first:border-t-0">
                    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-line bg-sage/30">
                      {src ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={src} alt={item.name} className="h-full w-full object-cover" />
                      ) : (
                        <PackageSearch className="h-7 w-7 text-forest/80" strokeWidth={1.4} aria-hidden />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                            {itemCategoryLabel(item.category)}
                          </p>
                          <h3 className="mt-1 text-[15px] font-semibold leading-snug tracking-[-0.02em] text-forest">
                            {item.name}
                          </h3>
                        </div>
                        <Badge tone={statusTone(item.status)}>{itemStatusLabel(item.status)}</Badge>
                      </div>
                      <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">
                        {item.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ink-soft">
                        <span>Found: {item.foundLocation}</span>
                        <span>Kept at: {item.currentlyKeptAt}</span>
                        <span>Finder: {item.finderName}</span>
                        <span className="font-mono text-[11px]">{formatDate(item.dateFound)}</span>
                      </div>
                      {item.status === "RETURNED" ? (
                        <div className="mt-3 border-t border-line/70 pt-3">
                          {ownerConfirmation ? (
                            <>
                              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                                Owner confirmed receipt
                              </p>
                              <dl className="mt-2 grid gap-x-4 gap-y-1 text-[12px] text-ink-soft sm:grid-cols-2">
                                <div>
                                  <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                                    Owner:
                                  </dt>{" "}
                                  <dd className="inline">{ownerConfirmation.ownerName}</dd>
                                </div>
                                <div>
                                  <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                                    Return method:
                                  </dt>{" "}
                                  <dd className="inline">Direct return (confirmed by owner)</dd>
                                </div>
                                <div>
                                  <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                                    Confirmed on:
                                  </dt>{" "}
                                  <dd className="inline">
                                    {formatDateTime(ownerConfirmation.confirmedAt)}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                                    Status:
                                  </dt>{" "}
                                  <dd className="inline font-semibold text-forest">
                                    RETURNED TO OWNER
                                  </dd>
                                </div>
                              </dl>
                            </>
                          ) : (
                            <>
                              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                                Handover confirmed
                              </p>
                              <dl className="mt-2 grid gap-x-4 gap-y-1 text-[12px] text-ink-soft sm:grid-cols-2">
                                <div>
                                  <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                                    Owner:
                                  </dt>{" "}
                                  <dd className="inline">
                                    {adminHandover?.ownerName ?? "Not specified"}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                                    Department:
                                  </dt>{" "}
                                  <dd className="inline">
                                    {adminHandover?.departmentName ?? "Not specified"}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                                    Handover date and time:
                                  </dt>{" "}
                                  <dd className="inline">
                                    {adminHandover
                                      ? formatDateTime(adminHandover.handoverAt)
                                      : "Not specified"}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                                    Confirmed by:
                                  </dt>{" "}
                                  <dd className="inline">
                                    {adminHandover?.adminName ?? "Not specified"}
                                  </dd>
                                </div>
                                <div className="sm:col-span-2">
                                  <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                                    Remarks:
                                  </dt>{" "}
                                  <dd className="inline whitespace-pre-line">
                                    {adminHandover?.remarks || "No remarks"}
                                  </dd>
                                </div>
                              </dl>
                            </>
                          )}
                        </div>
                      ) : (
                        <div className="mt-3 border-t border-line/70 pt-3">
                          <Link
                            href={`/lost-found/found-reports/${item.id}/handover`}
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-forest px-4 text-[12px] font-semibold text-paper transition-colors duration-150 hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                            Confirm Handover
                          </Link>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
