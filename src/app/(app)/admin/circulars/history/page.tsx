import Link from "next/link";
import { ArrowLeft, CirclePlus, History, Megaphone, Pencil, Trash2 } from "lucide-react";

import { PageHeading } from "@/components/dashboard/page-heading";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge, type Tone } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTime } from "@/lib/format";
import { riseDelay } from "@/lib/motion";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

const actionMeta: Record<string, { label: string; tone: Tone; icon: typeof Megaphone }> = {
  CIRCULAR_CREATED: { label: "Draft created", tone: "neutral", icon: CirclePlus },
  CIRCULAR_UPDATED: { label: "Circular updated", tone: "warning", icon: Pencil },
  CIRCULAR_PUBLISHED: { label: "Circular published", tone: "success", icon: Megaphone },
  CIRCULAR_DELETED: { label: "Circular deleted", tone: "critical", icon: Trash2 },
};

type HistoryMeta = {
  title: string | null;
  status: string | null;
  attachments: number | null;
  messagePreview: string | null;
};

function readMeta(meta: unknown): HistoryMeta {
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) {
    return { title: null, status: null, attachments: null, messagePreview: null };
  }
  const record = meta as Record<string, unknown>;
  return {
    title: typeof record.title === "string" && record.title.trim() ? record.title.trim() : null,
    status: typeof record.status === "string" ? record.status : null,
    attachments: typeof record.attachments === "number" ? record.attachments : null,
    messagePreview: typeof record.messagePreview === "string" ? record.messagePreview : null,
  };
}

export default async function CircularHistoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireRole("ADMIN");
  const params = await searchParams;
  const circularId = one(params.circularId)?.trim() || null;

  const [logs, filteredCircular, existingCirculars] = await Promise.all([
    prisma.adminAuditLog.findMany({
      where: {
        entityType: "Circular",
        ...(circularId ? { entityId: circularId } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true,
        action: true,
        entityId: true,
        meta: true,
        createdAt: true,
        actor: { select: { name: true, role: true } },
      },
    }),
    circularId
      ? prisma.circular.findUnique({
          where: { id: circularId },
          select: { id: true, title: true },
        })
      : Promise.resolve(null),
    prisma.circular.findMany({ select: { id: true } }),
  ]);

  const existingIds = new Set(existingCirculars.map((circular) => circular.id));
  const filteredTitle =
    filteredCircular?.title?.trim() ||
    logs.map((log) => readMeta(log.meta).title).find(Boolean) ||
    (filteredCircular ? "College circular" : null);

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
        title="Circular history"
        description="Every circular action is logged from the live database: drafts created, edits, publications, and deletions."
        aside={
          <Badge tone="neutral">
            {logs.length} {logs.length === 1 ? "entry" : "entries"}
          </Badge>
        }
      />

      {circularId ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-sage/30 px-4 py-3 text-[12px] leading-relaxed text-ink-soft">
          <span>
            Showing history for{" "}
            <span className="font-semibold text-forest">{filteredTitle ?? "this circular"}</span>
            {!existingIds.has(circularId) ? " (deleted)" : ""}.
          </span>
          <Link
            href="/admin/circulars/history"
            className="font-medium text-forest underline decoration-line underline-offset-4 hover:decoration-forest"
          >
            Show all history
          </Link>
        </div>
      ) : null}

      <section aria-labelledby="circular-history-list">
        <SectionHeading
          id="circular-history-list"
          eyebrow="Audit log"
          title="Recent activity"
          description="Newest actions appear first. Attachments are counted at the time of each action."
        />

        <div className="mt-4 border border-line bg-paper">
          {logs.length === 0 ? (
            <EmptyState
              icon={History}
              title={circularId ? "No history for this circular yet" : "No circular history yet"}
              description={
                circularId
                  ? "Actions on this circular will appear here as they happen."
                  : "Create, edit, publish, or delete a circular and its history will be recorded here."
              }
            />
          ) : (
            <ul className="divide-y divide-line">
              {logs.map((log, index) => {
                const action = actionMeta[log.action] ?? {
                  label: "Circular updated",
                  tone: "neutral" as Tone,
                  icon: Pencil,
                };
                const Icon = action.icon;
                const meta = readMeta(log.meta);
                const title = meta.title ?? "College circular";
                const stillExists = existingIds.has(log.entityId);
                return (
                  <li
                    key={log.id}
                    className="cp-rise flex gap-3 px-4 py-4 sm:px-5"
                    style={riseDelay(index)}
                  >
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-ivory text-moss">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={action.tone}>{action.label}</Badge>
                        {meta.status ? (
                          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                            {meta.status}
                          </span>
                        ) : null}
                        {meta.attachments !== null ? (
                          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                            {meta.attachments}{" "}
                            {meta.attachments === 1 ? "image" : "images"}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                        {stillExists ? (
                          <Link
                            href={`/admin/circulars/${log.entityId}`}
                            className="text-[13px] font-semibold text-forest underline decoration-transparent underline-offset-4 hover:decoration-forest"
                          >
                            {title}
                          </Link>
                        ) : (
                          <span className="text-[13px] font-semibold text-ink-soft">
                            {title}
                            {log.action === "CIRCULAR_DELETED" ? " (deleted)" : ""}
                          </span>
                        )}
                      </div>
                      {meta.messagePreview ? (
                        <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-ink-soft">
                          {meta.messagePreview}
                        </p>
                      ) : null}
                      <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-moss">
                        {formatDateTime(log.createdAt)} &middot; By {log.actor.name}
                      </p>
                    </div>
                    {stillExists && log.action !== "CIRCULAR_DELETED" ? (
                      <Link
                        href={`/admin/circulars/history?circularId=${log.entityId}`}
                        className="hidden h-10 shrink-0 items-center rounded-[14px] px-2 text-[11px] font-medium text-ink-soft transition-colors duration-150 hover:bg-ivory hover:text-forest sm:inline-flex"
                      >
                        Only this circular
                      </Link>
                    ) : null}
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
