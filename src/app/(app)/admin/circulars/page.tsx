import Link from "next/link";
import {
  CheckCircle2,
  CirclePlus,
  Eye,
  History,
  Megaphone,
  Pencil,
} from "lucide-react";

import { DeleteCircularButton } from "@/components/circulars/delete-circular-button";
import { PageHeading } from "@/components/dashboard/page-heading";
import { PulseStrip } from "@/components/dashboard/pulse-strip";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { ViewTabs } from "@/components/issues/view-tabs";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { circularDisplayTitle } from "@/lib/circulars";
import { formatDateTime } from "@/lib/format";
import { riseDelay } from "@/lib/motion";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

const noticeMessages: Record<string, string> = {
  published: "Circular published. Every active student has been notified.",
  draft: "Draft saved. It stays hidden from students until you publish it.",
  updated: "Circular updated and student dashboards have been refreshed.",
  deleted: "Circular deleted. It has been removed from student dashboards and notifications.",
};

export default async function AdminCircularsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const view = one(params.view) === "drafts" ? "drafts" : "published";
  const notice = noticeMessages[one(params.notice) ?? ""] ?? null;

  const [circulars, historyCount] = await Promise.all([
    prisma.circular.findMany({
      orderBy: [{ updatedAt: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        message: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        publishedAt: true,
        createdBy: { select: { name: true } },
        attachments: {
          select: { id: true, fileName: true, fileUrl: true },
          orderBy: { createdAt: "asc" },
          take: 4,
        },
      },
    }),
    prisma.adminAuditLog.count({ where: { entityType: "Circular" } }),
  ]);

  const published = circulars.filter((circular) => circular.status === "PUBLISHED");
  const drafts = circulars.filter((circular) => circular.status === "DRAFT");
  const visible = view === "drafts" ? drafts : published;
  const imageCount = circulars.reduce((total, circular) => total + circular.attachments.length, 0);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Campus operations"
        title="Circular management"
        description="Create college announcements, attach posters or images, save drafts, and publish circulars to every student. Published circulars are visible to students immediately and trigger notifications."
        aside={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/circulars/new"
              className="inline-flex h-11 items-center gap-2 rounded-[14px] bg-forest px-4 text-sm font-medium text-paper transition-colors duration-150 hover:bg-forest/90"
            >
              <CirclePlus className="h-4 w-4" aria-hidden />
              Create new circular
            </Link>
            <Link
              href="/admin/circulars/history"
              className="inline-flex h-11 items-center gap-2 rounded-[14px] border border-line bg-paper px-3 text-[12px] font-medium text-forest transition-colors duration-150 hover:bg-sage/40"
            >
              <History className="h-4 w-4" aria-hidden />
              View circular history
            </Link>
          </div>
        }
      />

      {notice ? (
        <div
          role="status"
          className="cp-rise flex items-start gap-2 border border-forest/20 bg-sage/50 px-4 py-3 text-[13px] leading-relaxed text-forest"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{notice}</span>
        </div>
      ) : null}

      <PulseStrip
        label="Circular pulse"
        items={[
          { label: "Published", value: published.length, note: "Visible to students" },
          { label: "Drafts", value: drafts.length, note: "Only admins can see" },
          { label: "Images", value: imageCount, note: "Attached to circulars" },
          { label: "History", value: historyCount, note: "Admin actions logged" },
        ]}
      />

      <section aria-labelledby="admin-circular-list">
        <SectionHeading
          id="admin-circular-list"
          eyebrow="Announcements"
          title="Circulars"
          description="Switch between published and draft circulars. Open any circular to preview it, edit its content or images, view its history, or delete it."
          aside={
            <span className="rounded-[12px] border border-line bg-paper px-2 py-0.5 font-mono text-[11px] tabular-nums text-ink-soft">
              {visible.length} shown
            </span>
          }
        />

        <div className="mt-4 border border-line bg-paper">
          <ViewTabs
            basePath="/admin/circulars"
            current={view}
            views={[
              { value: "published", label: "Published Circulars", count: published.length },
              { value: "drafts", label: "Draft Circulars", count: drafts.length },
            ]}
          />

          {visible.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title={view === "drafts" ? "No draft circulars" : "No published circulars yet"}
              description={
                view === "drafts"
                  ? "Save a circular as draft to keep working on it before students can see it."
                  : "Create and publish a circular to notify students and make it available on their dashboard."
              }
            />
          ) : (
            <ul className="divide-y divide-line">
              {visible.map((circular, index) => {
                const title = circularDisplayTitle(circular.title);
                const firstImage = circular.attachments[0];
                const isPublished = circular.status === "PUBLISHED";
                return (
                  <li
                    key={circular.id}
                    className="cp-rise flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5"
                    style={riseDelay(index)}
                  >
                    <div className="flex min-w-0 items-start gap-4">
                      {firstImage ? (
                        <Link
                          href={`/admin/circulars/${circular.id}`}
                          className="hidden h-20 w-28 shrink-0 overflow-hidden rounded-[12px] border border-line bg-ivory sm:block"
                          aria-label={`Preview ${title}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={firstImage.fileUrl}
                            alt={firstImage.fileName}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </Link>
                      ) : null}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={isPublished ? "success" : "warning"}>
                            {isPublished ? "Published" : "Draft"}
                          </Badge>
                          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                            {circular.attachments.length}{" "}
                            {circular.attachments.length === 1 ? "image" : "images"}
                          </span>
                        </div>
                        <Link
                          href={`/admin/circulars/${circular.id}`}
                          className="mt-2 block text-balance text-[15px] font-semibold leading-snug tracking-[-0.015em] text-forest underline decoration-transparent underline-offset-4 hover:decoration-forest"
                        >
                          {title}
                        </Link>
                        {circular.message ? (
                          <p className="mt-1 line-clamp-2 whitespace-pre-line text-[12px] leading-relaxed text-ink-soft">
                            {circular.message}
                          </p>
                        ) : (
                          <p className="mt-1 text-[12px] italic text-moss">
                            Image-only circular
                          </p>
                        )}
                        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.08em] text-moss">
                          {isPublished && circular.publishedAt
                            ? `Published ${formatDateTime(circular.publishedAt)}`
                            : `Updated ${formatDateTime(circular.updatedAt)}`}{" "}
                          &middot; By {circular.createdBy.name}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      <Link
                        href={`/admin/circulars/${circular.id}`}
                        className="inline-flex h-10 items-center gap-1.5 rounded-[14px] border border-line bg-paper px-3 text-[12px] font-medium text-forest transition-colors duration-150 hover:bg-sage/40"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden />
                        Preview
                      </Link>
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
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
