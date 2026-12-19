import { Badge } from "@/components/ui/badge";
import { statusLabel, type IssueStatus } from "@/lib/domain";
import { formatDateTime } from "@/lib/format";
import { riseDelay } from "@/lib/motion";

type TimelineUpdate = {
  id: string;
  fromStatus: IssueStatus | null;
  status: IssueStatus | null;
  note: string;
  isInternal: boolean;
  createdAt: Date;
  actor: { id: string; name: string; role: string };
};

const roleLabel: Record<string, string> = {
  STUDENT: "Student",
  ADMIN: "Campus operations",
  MAINTENANCE: "Maintenance",
};

export function IssueTimeline({ updates }: { updates: TimelineUpdate[] }) {
  if (updates.length === 0) {
    return <p className="px-1 py-6 text-[13px] text-ink-soft">No updates recorded yet.</p>;
  }

  return (
    <ol className="relative ml-1 border-l border-line">
      {updates.map((update, index) => (
        <li key={update.id} className="cp-rise relative pb-6 pl-5 last:pb-1" style={riseDelay(index)}>
          <span
            className={`absolute -left-[4.5px] top-1.5 h-2 w-2 rounded-full border ${
              update.isInternal
                ? "border-moss bg-moss"
                : update.status === "RESOLVED"
                  ? "border-forest bg-forest"
                  : update.status === "REJECTED"
                    ? "border-alert bg-alert"
                    : "border-pulse bg-paper"
            }`}
            aria-hidden
          />
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[13px] font-semibold text-forest">
              {update.fromStatus && update.status && update.fromStatus !== update.status
                ? `${statusLabel(update.fromStatus)} → ${statusLabel(update.status)}`
                : update.status
                  ? statusLabel(update.status)
                  : "Note"}
            </p>
            {update.isInternal ? <Badge tone="neutral">Internal</Badge> : null}
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{update.note}</p>
          <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-moss">
            {update.actor.name} · {roleLabel[update.actor.role] ?? update.actor.role} ·{" "}
            {formatDateTime(update.createdAt)}
          </p>
        </li>
      ))}
    </ol>
  );
}
