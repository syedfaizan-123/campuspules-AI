import Link from "next/link";
import { ArrowUpRight, Bell, Megaphone } from "lucide-react";

import { PageHeading } from "@/components/dashboard/page-heading";
import { PulseStrip } from "@/components/dashboard/pulse-strip";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ViewTabs } from "@/components/issues/view-tabs";
import {
  circularDisplayTitle,
  circularFilter,
  isRecentCircular,
} from "@/lib/circulars";
import { formatDateTime } from "@/lib/format";
import { riseDelay } from "@/lib/motion";
import { getUnreadCount } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

export default async function StudentCircularsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireRole("STUDENT");
  const params = await searchParams;
  const filter = circularFilter(params.view);

  const [rows, unreadNotifications] = await Promise.all([
    prisma.circular.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        message: true,
        publishedAt: true,
        createdAt: true,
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
    }),
    getUnreadCount(user.id),
  ]);

  const circulars = rows.map((row) => {
    const publishedAt = row.publishedAt ?? row.createdAt;
    const read = row.reads.some((entry) => entry.isRead);
    return { ...row, publishedAt, read, isNew: isRecentCircular(publishedAt) };
  });

  const counts = {
    all: circulars.length,
    new: circulars.filter((item) => item.isNew).length,
    unread: circulars.filter((item) => !item.read).length,
    read: circulars.filter((item) => item.read).length,
  };
  const visible = circulars.filter((item) => {
    if (filter === "new") return item.isNew;
    if (filter === "unread") return !item.read;
    if (filter === "read") return item.read;
    return true;
  });
  const emptyTitle =
    circulars.length === 0
      ? "No circulars yet"
      : filter === "unread"
        ? "No unread circulars"
        : filter === "read"
          ? "No read circulars yet"
          : filter === "new"
            ? "No new circulars this week"
            : "No circulars match this view";
  const emptyDescription =
    circulars.length === 0
      ? "When the college publishes an announcement, it will appear here and in your notifications."
      : filter === "unread"
        ? "You are all caught up. Open a circular and it will move to Read circulars."
        : filter === "read"
          ? "Open an unread circular to mark it as read."
          : filter === "new"
            ? "Circulars published in the last 7 days will appear here."
            : "Try another view to see more circulars.";

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Campus announcements"
        title="Circulars"
        description="College announcements published by the administration. Open a circular to read the full message and view its images."
        aside={
          <Link
            href="/notifications"
            className="inline-flex h-11 items-center gap-2 rounded-[14px] border border-line bg-paper px-3 text-[12px] font-medium text-forest transition-colors duration-150 hover:bg-sage/40"
          >
            <Bell className="h-4 w-4" aria-hidden />
            Notifications
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-semibold ${
                unreadNotifications > 0 ? "bg-pulse text-paper" : "bg-ivory text-moss"
              }`}
            >
              {unreadNotifications}
            </span>
          </Link>
        }
      />

      <PulseStrip
        label="Circular pulse"
        items={[
          { label: "All circulars", value: counts.all, note: "Published announcements" },
          { label: "New", value: counts.new, note: "Published in the last 7 days" },
          { label: "Unread", value: counts.unread, note: "Waiting for you to open" },
          { label: "Read", value: counts.read, note: "Already opened" },
        ]}
      />

      <section aria-labelledby="circular-list">
        <SectionHeading
          id="circular-list"
          eyebrow="Announcements"
          title="Your circulars"
          description="New circulars are published in the last 7 days. Unread circulars carry a New label until you open them."
          aside={
            <span className="rounded-[12px] border border-line bg-paper px-2 py-0.5 font-mono text-[11px] tabular-nums text-ink-soft">
              {visible.length} {visible.length === 1 ? "circular" : "circulars"}
            </span>
          }
        />

        <div className="mt-4 border border-line bg-paper">
          <ViewTabs
            basePath="/circulars"
            current={filter}
            views={[
              { value: "all", label: "All Circulars", count: counts.all },
              { value: "new", label: "New Circulars", count: counts.new },
              { value: "unread", label: "Unread Circulars", count: counts.unread },
              { value: "read", label: "Read Circulars", count: counts.read },
            ]}
          />

          {visible.length === 0 ? (
            <EmptyState icon={Megaphone} title={emptyTitle} description={emptyDescription} />
          ) : (
            <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-3">
              {visible.map((circular, index) => {
                const title = circularDisplayTitle(circular.title);
                return (
                  <article
                    key={circular.id}
                    className={`cp-rise flex min-w-0 flex-col overflow-hidden rounded-[20px] border shadow-[var(--cp-shadow)] ${
                      circular.read ? "border-line bg-paper" : "border-pulse/30 bg-sage/25"
                    }`}
                    style={riseDelay(index)}
                  >
                    {circular.attachments.length > 0 ? (
                      <Link
                        href={`/circulars/${circular.id}`}
                        className="block overflow-hidden border-b border-line bg-ivory"
                        aria-label={`Open ${title}`}
                      >
                        {circular.attachments.length === 1 ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={circular.attachments[0].fileUrl}
                            alt={circular.attachments[0].fileName}
                            className="aspect-[16/10] w-full object-cover transition-transform duration-200 hover:scale-[1.02]"
                            loading="lazy"
                          />
                        ) : (
                          <div className="grid grid-cols-2 gap-px bg-line">
                            {circular.attachments.map((attachment) => (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                key={attachment.id}
                                src={attachment.fileUrl}
                                alt={attachment.fileName}
                                className="aspect-[4/3] w-full object-cover transition-transform duration-200 hover:scale-[1.02]"
                                loading="lazy"
                              />
                            ))}
                          </div>
                        )}
                      </Link>
                    ) : null}

                    <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        {circular.read ? (
                          <Badge tone="neutral">Read</Badge>
                        ) : (
                          <Badge tone="info">New</Badge>
                        )}
                        {circular.attachments.length > 0 ? (
                          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                            {circular.attachments.length}{" "}
                            {circular.attachments.length === 1 ? "image" : "images"}
                          </span>
                        ) : null}
                      </div>

                      <div>
                        <h3 className="text-balance text-[17px] font-semibold leading-tight tracking-[-0.025em] text-forest">
                          {title}
                        </h3>
                        {circular.message ? (
                          <p className="mt-2 line-clamp-5 whitespace-pre-line text-[13px] leading-relaxed text-ink-soft">
                            {circular.message}
                          </p>
                        ) : (
                          <p className="mt-2 text-[13px] leading-relaxed text-moss">
                            Open this circular to view the attached image.
                          </p>
                        )}
                      </div>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                        <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-moss">
                          {formatDateTime(circular.publishedAt)}
                        </p>
                        <Link
                          href={`/circulars/${circular.id}`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-forest px-4 text-[12px] font-semibold text-paper transition-colors duration-150 hover:bg-forest/90"
                        >
                          {circular.read ? "View circular" : "Read circular"}
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
