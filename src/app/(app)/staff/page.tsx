import { CheckCircle2, ClipboardList, Wrench } from "lucide-react";

import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { CampusMap } from "@/components/dashboard/campus-map";
import { PageHeading } from "@/components/dashboard/page-heading";
import { PulseStrip } from "@/components/dashboard/pulse-strip";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { StaffTaskList } from "@/components/dashboard/staff-task-list";
import { Badge } from "@/components/ui/badge";
import { demoActivity, demoIssues } from "@/lib/demo-data";
import { requireRole } from "@/lib/session";

export default async function StaffDashboard() {
  const user = await requireRole("MAINTENANCE");
  const assigned = demoIssues.filter(
    (issue) => issue.status === "ASSIGNED" || issue.status === "IN_PROGRESS",
  );

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Maintenance workspace"
        title={`Hello, ${user.name.split(" ")[0]}`}
        description="Your assigned work, ordered so the urgent jobs surface first."
        aside={<Badge tone="success">On duty · Electrical</Badge>}
      />

      <PulseStrip
        label="Shift pulse"
        items={[
          { label: "Assigned to me", value: assigned.length },
          { label: "In progress", value: assigned.filter((issue) => issue.status === "IN_PROGRESS").length },
          { label: "Resolved campus-wide", value: demoIssues.filter((issue) => issue.status === "RESOLVED").length },
        ]}
      />

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-8">
          <div>
            <SectionHeading
              eyebrow="Your shift"
              title="Work queue"
              description="Expand a task for reporting details."
              aside={<Badge tone="neutral">{assigned.length} assigned</Badge>}
            />
            <div className="mt-4">
              <StaffTaskList issues={assigned} />
            </div>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
            <span className="inline-flex items-center gap-1.5">
              <ClipboardList className="h-3.5 w-3.5" aria-hidden /> Open details per task
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wrench className="h-3.5 w-3.5" aria-hidden /> Priority-first ordering
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Demo dataset
            </span>
          </div>
        </div>
        <div className="min-w-0 space-y-8">
          <div>
            <SectionHeading eyebrow="Spatial view" title="Your route" />
            <div className="mt-4">
              <CampusMap issues={assigned} compact />
            </div>
          </div>
          <ActivityFeed items={demoActivity} />
        </div>
      </div>
    </div>
  );
}
