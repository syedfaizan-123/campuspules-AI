import { AlertTriangle, CheckCircle2, Sparkles } from "lucide-react";

import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { CampusMap } from "@/components/dashboard/campus-map";
import { IssueTable } from "@/components/dashboard/issue-table";
import { PageHeading } from "@/components/dashboard/page-heading";
import { PulseStrip } from "@/components/dashboard/pulse-strip";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { demoActivity, demoFoundItems, demoIssues, demoLostItems, demoMatches, issuesByCategory } from "@/lib/demo-data";
import { requireRole } from "@/lib/session";

export default async function AdminDashboard() {
  await requireRole("ADMIN");

  const open = demoIssues.filter((issue) => issue.status !== "RESOLVED").length;
  const urgent = demoIssues.filter((issue) => issue.priority === "HIGH" || issue.priority === "CRITICAL");
  const resolved = demoIssues.filter((issue) => issue.status === "RESOLVED").length;

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Campus operations"
        title="Operations overview"
        description="Where campus needs attention right now — priorities, locations and recovery activity."
        aside={<Badge tone="neutral">Demo dataset · not production data</Badge>}
      />

      <PulseStrip
        label="Campus pulse"
        items={[
          { label: "Total issues", value: demoIssues.length },
          { label: "Open", value: open },
          { label: "Critical / high", value: urgent.length },
          { label: "Resolved", value: resolved },
        ]}
      />

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-8">
          <section className="border-y-2 border-alert/60 bg-paper" aria-labelledby="priority-board">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line bg-alert/5 px-5 py-4">
              <div>
                <p className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-alert">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
                  Priority board
                </p>
                <h2 id="priority-board" className="mt-1.5 text-[24px] font-semibold tracking-[-0.03em] text-forest">
                  Needs attention
                </h2>
              </div>
              <Badge tone="critical">{urgent.length} priority reports</Badge>
            </div>
            <ul className="grid divide-y divide-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              {urgent.map((issue) => (
                <li key={issue.complaintId} className="px-5 py-4 first:sm:pl-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      {issue.complaintId}
                    </p>
                    <Badge tone={issue.priority === "CRITICAL" ? "critical" : "high"}>{issue.priority}</Badge>
                  </div>
                  <p className="mt-2 text-[15px] font-semibold leading-snug tracking-tight text-forest">
                    {issue.title}
                  </p>
                  <p className="mt-1 text-[13px] text-ink-soft">{issue.location}</p>
                </li>
              ))}
            </ul>
          </section>

          <IssueTable issues={demoIssues} title="All campus issues" description="Search by complaint ID, category or location." />

          <section aria-label="Lost and found snapshot" className="flex flex-wrap divide-x divide-line border-y border-line bg-paper/60">
            {[
              { label: "Lost reported", value: demoLostItems.length },
              { label: "Found reported", value: demoFoundItems.length },
              { label: "Potential matches", value: demoMatches.length },
              { label: "Items returned", value: demoLostItems.filter((item) => item.status === "Returned").length },
            ].map((item) => (
              <div key={item.label} className="min-w-[140px] flex-1 px-5 py-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-moss">{item.label}</p>
                <p className="mt-1.5 text-[24px] font-semibold tabular-nums tracking-tight text-forest">
                  {item.value}
                </p>
              </div>
            ))}
          </section>
        </div>

        <div className="min-w-0 space-y-8">
          <div>
            <SectionHeading eyebrow="Spatial view" title="Where it is happening" />
            <div className="mt-4">
              <CampusMap issues={demoIssues} compact />
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Distribution" title="Issue mix" />
            <div className="mt-4 space-y-4 border-y border-line bg-paper/60 px-4 py-5 sm:px-5">
              {issuesByCategory.map((category) => (
                <ProgressBar key={category.label} {...category} />
              ))}
            </div>
          </div>
          <blockquote className="border-l-2 border-pulse bg-paper/60 px-5 py-4">
            <p className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-moss">
              <CheckCircle2 className="h-3.5 w-3.5 text-forest" aria-hidden />
              Resolution signal · demo
            </p>
            <p className="mt-3 text-[16px] leading-relaxed text-forest">
              <Sparkles className="mr-1 inline h-4 w-4 text-pulse" aria-hidden />
              Electrical and plumbing account for most open work. Assign high-priority tickets first; live trend
              detection arrives with the reporting service.
            </p>
          </blockquote>
          <ActivityFeed items={demoActivity} />
        </div>
      </div>
    </div>
  );
}
