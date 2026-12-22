import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import type { Prisma } from "@prisma/client";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  MapPin,
  PackageSearch,
  UserRound,
} from "lucide-react";

import { PageHeading } from "@/components/dashboard/page-heading";
import { Badge, statusTone } from "@/components/ui/badge";
import { formatDate, formatDateTime } from "@/lib/format";
import { returnDetailFor } from "@/lib/handover";
import { foundItemImageSrc, itemCategoryLabel, itemStatusLabel } from "@/lib/lost-found";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-t border-line py-3 first:border-t-0 first:pt-0 last:pb-0">
      <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
        {label}
      </dt>
      <dd className="mt-1 text-[13px] leading-relaxed text-forest">{children}</dd>
    </div>
  );
}

export default async function FoundItemReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const search = await searchParams;

  const item = await prisma.foundItem.findUnique({
    where: { id },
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
      approxTimeFound: true,
      currentlyKeptAt: true,
      handedToOffice: true,
      status: true,
      createdAt: true,
      user: { select: { name: true } },
    },
  });
  if (!item) notFound();

  const recoverySelect = {
    returnMethod: true,
    recoveredAt: true,
    departmentName: true,
    note: true,
    returnedToUserId: true,
    returnedToUser: { select: { name: true } },
    confirmedBy: { select: { name: true } },
  } satisfies Prisma.ItemRecoverySelect;
  const recovery = await prisma.itemRecovery.findFirst({
    where: {
      foundItemId: id,
      ...(user.role === "ADMIN" ? {} : { returnedToUserId: user.id }),
    },
    orderBy: { createdAt: "desc" },
    select: recoverySelect,
  });
  const showReturn = user.role === "ADMIN" || Boolean(recovery);
  const returnDetail = returnDetailFor(user, recovery);
  const adminHandover = returnDetail?.method === "ADMIN_HANDOVER" ? returnDetail : null;
  const ownerConfirmation = returnDetail?.method === "OWNER_CONFIRMATION" ? returnDetail : null;

  const matches = await prisma.itemMatch.findMany({
    where: { foundItemId: id, lostItem: { userId: user.id } },
    orderBy: { score: "desc" },
    select: {
      score: true,
      reasons: true,
      lostItem: { select: { name: true } },
    },
  });

  const src = foundItemImageSrc({ id: item.id, imageUrl: item.imageUrl });

  return (
    <div className="max-w-3xl space-y-8">
      <Link
        href="/lost-found"
        className="inline-flex min-h-11 items-center gap-2 text-[13px] font-medium text-forest underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Back to lost &amp; found
      </Link>

      {search.handover === "1" && showReturn ? (
        <div
          role="status"
          className="cp-rise flex items-start gap-3 border border-forest/30 bg-sage/40 px-4 py-3"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden />
          <div>
            <p className="text-[13px] font-semibold text-forest">
              {returnDetail?.method === "OWNER_CONFIRMATION"
                ? "Return confirmed"
                : "Handover confirmed"}
            </p>
            <p className="mt-0.5 text-[12px] text-ink-soft">
              The item has been marked as returned to its owner.
            </p>
          </div>
        </div>
      ) : null}

      <PageHeading
        eyebrow="Lost & found · Found report"
        title={item.name}
        description="Someone reported finding this item. Please review the details and verify whether it belongs to you before claiming it."
        aside={<Badge tone={statusTone(item.status)}>{itemStatusLabel(item.status)}</Badge>}
      />

      {user.role === "ADMIN" && item.status !== "RETURNED" ? (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/lost-found/found-reports/${item.id}/handover`}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-forest px-5 text-[12px] font-semibold text-paper transition-colors duration-150 hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden />
            Confirm Handover
          </Link>
        </div>
      ) : null}

      {(item.status === "RETURNED" || recovery) && showReturn ? (
        <section
          aria-labelledby="handover-summary"
          className="border border-line bg-paper p-4 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">
                {ownerConfirmation ? "Return" : "Handover"}
              </p>
              <h2
                id="handover-summary"
                className="mt-1 text-[16px] font-semibold tracking-tight text-forest"
              >
                {ownerConfirmation ? "Returned directly to owner" : "Returned to owner"}
              </h2>
            </div>
            <Badge tone="success">RETURNED TO OWNER</Badge>
          </div>
          {ownerConfirmation ? (
            <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-line pt-4 text-[13px] sm:grid-cols-2">
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Item name
                </dt>
                <dd className="mt-1 text-forest">{item.name}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Item category
                </dt>
                <dd className="mt-1 text-forest">{itemCategoryLabel(item.category)}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Owner name
                </dt>
                <dd className="mt-1 text-forest">{ownerConfirmation.ownerName}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Return method
                </dt>
                <dd className="mt-1 text-forest">Direct return (confirmed by owner)</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Confirmed on
                </dt>
                <dd className="mt-1 text-forest">
                  {formatDateTime(ownerConfirmation.confirmedAt)}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Status
                </dt>
                <dd className="mt-1 font-semibold text-forest">RETURNED TO OWNER</dd>
              </div>
            </dl>
          ) : (
            <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-line pt-4 text-[13px] sm:grid-cols-2">
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Item name
                </dt>
                <dd className="mt-1 text-forest">{item.name}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Item category
                </dt>
                <dd className="mt-1 text-forest">{itemCategoryLabel(item.category)}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Owner name
                </dt>
                <dd className="mt-1 text-forest">{adminHandover?.ownerName ?? "Not specified"}</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Department
                </dt>
                <dd className="mt-1 text-forest">
                  {adminHandover?.departmentName ?? "Not specified"}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Handover date and time
                </dt>
                <dd className="mt-1 text-forest">
                  {adminHandover ? formatDateTime(adminHandover.handoverAt) : "Not specified"}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Confirmed by
                </dt>
                <dd className="mt-1 text-forest">{adminHandover?.adminName ?? "Not specified"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Remarks
                </dt>
                <dd className="mt-1 whitespace-pre-line text-forest">
                  {adminHandover?.remarks || "No remarks"}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Status
                </dt>
                <dd className="mt-1 font-semibold text-forest">RETURNED TO OWNER</dd>
              </div>
            </dl>
          )}
        </section>
      ) : null}

      <section
        aria-label="Found item details"
        className="border border-line bg-paper p-4 sm:p-6"
      >
        <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
          <div className="flex h-44 w-full items-center justify-center overflow-hidden rounded-[14px] border border-line bg-sage/30 sm:h-36">
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt={item.name} className="h-full w-full object-cover" />
            ) : (
              <PackageSearch className="h-10 w-10 text-forest/80" strokeWidth={1.4} aria-hidden />
            )}
          </div>

          <dl>
            <DetailRow label="Item name">{item.name}</DetailRow>
            <DetailRow label="Category">{itemCategoryLabel(item.category)}</DetailRow>
            <DetailRow label="Description">
              <span className="whitespace-pre-line">{item.description}</span>
            </DetailRow>
            <DetailRow label="Colour">{item.color || "Not specified"}</DetailRow>
            <DetailRow label="Brand">{item.brand || "Not specified"}</DetailRow>
          </dl>
        </div>

        <dl className="mt-5 border-t border-line pt-5">
          <DetailRow label="Found location">
            <span className="inline-flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" aria-hidden />
              {item.foundLocation}
            </span>
          </DetailRow>
          <DetailRow label="Date found">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-3.5 w-3.5 text-moss" aria-hidden />
              {formatDate(item.dateFound)}
              {item.approxTimeFound ? ` · ${item.approxTimeFound}` : ""}
            </span>
          </DetailRow>
          <DetailRow label="Currently kept at">{item.currentlyKeptAt}</DetailRow>
          <DetailRow label="Finder">
            <span className="inline-flex items-center gap-2">
              <UserRound className="h-3.5 w-3.5 text-moss" aria-hidden />
              {item.user.name}
            </span>
          </DetailRow>
          <DetailRow label="Reported to">College administrator</DetailRow>
          <DetailRow label="Handover">
            {item.handedToOffice
              ? "Handed to the college office"
              : "Currently kept by the finder"}
          </DetailRow>
          <DetailRow label="Current status">
            <Badge tone={statusTone(item.status)}>{itemStatusLabel(item.status)}</Badge>
          </DetailRow>
        </dl>
      </section>

      {matches.length > 0 ? (
        <section
          aria-labelledby="match-analysis"
          className="border border-line bg-paper p-4 sm:p-6"
        >
          <h2 id="match-analysis" className="text-[16px] font-semibold tracking-tight text-forest">
            Possible-match analysis
          </h2>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
            This compares your lost report with this found report using category, item name,
            description, colour, location and dates. It is a suggestion, not proof of ownership.
          </p>
          <ul className="mt-4 divide-y divide-line border-t border-line">
            {matches.map((match, index) => {
              const reasons = Array.isArray(match.reasons)
                ? match.reasons.filter((reason): reason is string => typeof reason === "string")
                : [];
              return (
                <li key={`${match.lostItem.name}-${index}`} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[13px] font-semibold text-forest">
                      Your lost report: {match.lostItem.name}
                    </p>
                    <span className="rounded-[12px] border border-line bg-ivory px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft">
                      Match score {match.score}/100
                    </span>
                  </div>
                  {reasons.length > 0 ? (
                    <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-[12px] leading-relaxed text-ink-soft">
                      {reasons.map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <p className="text-[12px] leading-relaxed text-ink-soft">
        A possible match does not confirm ownership. Verify the item with the finder or the
        college administrator before taking it.
      </p>
    </div>
  );
}
