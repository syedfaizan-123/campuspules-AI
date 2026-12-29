import type { CircularStatus } from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import {
  circularDisplayTitle,
  type CircularAttachmentView,
} from "@/lib/circulars";
import { formatDateTime } from "@/lib/format";

export type CircularDetailData = {
  id: string;
  title: string | null;
  message: string | null;
  status: CircularStatus;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  attachments: CircularAttachmentView[];
  createdBy?: { name: string } | null;
};

export function CircularDetailContent({
  circular,
  read = false,
  admin = false,
}: {
  circular: CircularDetailData;
  read?: boolean;
  admin?: boolean;
}) {
  const published = circular.status === "PUBLISHED";
  const publishedAt = circular.publishedAt ?? circular.createdAt;

  return (
    <article className="overflow-hidden border border-line bg-paper">
      <div className="border-b border-line p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          {admin ? (
            <Badge tone={published ? "success" : "warning"}>
              {published ? "Published" : "Draft"}
            </Badge>
          ) : read ? (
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
          {admin && !published ? (
            <span className="text-[11px] font-medium text-ink-soft">
              Draft preview &middot; hidden from students
            </span>
          ) : null}
        </div>
        <h1 className="mt-3 text-balance text-[30px] font-semibold leading-[1.08] tracking-[-0.04em] text-forest sm:text-[38px]">
          {circularDisplayTitle(circular.title)}
        </h1>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-moss">
          {published
            ? `Published ${formatDateTime(publishedAt)}`
            : `Draft · Updated ${formatDateTime(circular.updatedAt)}`}
          {admin && circular.createdBy ? ` · By ${circular.createdBy.name}` : ""}
        </p>
      </div>

      {circular.message ? (
        <div className="px-5 py-6 sm:px-7">
          <p className="whitespace-pre-line text-[15px] leading-7 text-ink-soft">
            {circular.message}
          </p>
        </div>
      ) : null}

      {circular.attachments.length > 0 ? (
        <div className={`p-5 sm:p-7 ${circular.message ? "border-t border-line" : ""}`}>
          <div
            className={`grid gap-3 ${
              circular.attachments.length === 1 ? "max-w-3xl" : "sm:grid-cols-2"
            }`}
          >
            {circular.attachments.map((attachment, index) => (
              <a
                key={attachment.id}
                href={attachment.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="group block overflow-hidden rounded-[16px] border border-line bg-ivory transition-colors duration-150 hover:border-forest/40"
                aria-label={`Open image ${index + 1}: ${attachment.fileName}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={attachment.fileUrl}
                  alt={attachment.fileName || `Circular image ${index + 1}`}
                  className={`w-full bg-ivory object-contain ${
                    circular.attachments.length === 1 ? "max-h-[560px]" : "max-h-[420px]"
                  }`}
                  loading={index === 0 ? "eager" : "lazy"}
                />
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </article>
  );
}
