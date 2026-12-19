import Image from "next/image";
import Link from "next/link";
import { Building2, CalendarDays, MapPin, UserRound, Wrench } from "lucide-react";

import { Badge, priorityTone, statusTone } from "@/components/ui/badge";
import { categoryLabel, statusLabel } from "@/lib/domain";
import { formatDate, formatFloor } from "@/lib/format";
import type { IssueSummary } from "@/lib/issues";

export function IssueCard({
  issue,
  showReporter = false,
  showAssignee = false,
}: {
  issue: IssueSummary;
  showReporter?: boolean;
  showAssignee?: boolean;
}) {
  const image = issue.images[0];
  const place = [issue.building, issue.area, formatFloor(issue.floor), issue.room ? `Room ${issue.room}` : null]
    .filter(Boolean)
    .join(" · ");
  const assignment = issue.assignments[0];
  const active = issue.status !== "RESOLVED" && issue.status !== "REJECTED";
  const due = active && assignment?.dueDate ? formatDate(assignment.dueDate) : null;

  return (
    <Link
      href={`/issues/${issue.id}`}
      className="group flex min-h-[92px] gap-3 border-b border-line px-4 py-4 transition duration-150 hover:-translate-y-px hover:bg-sage/25 hover:shadow-[0_10px_24px_-22px_rgba(0,0,0,.45)] active:scale-[0.995] sm:gap-4 sm:px-5"
    >
      {image ? (
        <Image
          src={`/api/issues/${issue.id}/images/${image.id}`}
          alt=""
          width={80}
          height={80}
          unoptimized
          className="h-16 w-16 shrink-0 rounded-[12px] border border-line object-cover sm:h-20 sm:w-20"
        />
      ) : (
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[12px] border border-line bg-ivory text-moss sm:h-20 sm:w-20">
          <Wrench className="h-5 w-5" aria-hidden />
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-moss">
            {issue.complaintId}
          </span>
          <Badge tone={statusTone(issue.status)}>{statusLabel(issue.status)}</Badge>
          <Badge tone={priorityTone(issue.priority)}>{issue.priority}</Badge>
          <Badge tone="neutral">{categoryLabel(issue.category)}</Badge>
        </span>
        <span className="mt-1.5 block truncate text-[15px] font-semibold tracking-[-0.01em] text-forest group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">
          {issue.title}
        </span>
        <span className="mt-0.5 line-clamp-2 block text-[12px] leading-relaxed text-ink-soft">
          {issue.description}
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-moss" aria-hidden />
            {place}
          </span>
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-moss" aria-hidden />
            {formatDate(issue.createdAt)}
          </span>
          {showReporter ? (
            <span className="inline-flex items-center gap-1">
              <UserRound className="h-3.5 w-3.5 shrink-0 text-moss" aria-hidden />
              {issue.reportedBy.name}
              <span className="font-mono text-[10px] text-moss">@{issue.reportedBy.username}</span>
            </span>
          ) : null}
          {showAssignee && (issue.assignedTo || issue.assignments[0]?.assigneeType === "EXTERNAL") ? (
            <span className="inline-flex items-center gap-1">
              <Wrench className="h-3.5 w-3.5 shrink-0 text-moss" aria-hidden />
              {issue.assignedTo ? (
                issue.assignedTo.name
              ) : (
                <>
                  External: {issue.assignments[0]?.externalName ?? "Maintenance staff"}
                </>
              )}
            </span>
          ) : null}
          {issue.department ? (
            <span className="inline-flex items-center gap-1">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-moss" aria-hidden />
              {issue.department.name}
            </span>
          ) : null}
          {due ? <span className="font-medium text-ink-soft">Due {due}</span> : null}
        </span>
      </span>
    </Link>
  );
}
