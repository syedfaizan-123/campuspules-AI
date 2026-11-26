import { ArrowUpRight, Camera, Compass, MapPinned, Sparkles } from "lucide-react";

import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { CampusMap } from "@/components/dashboard/campus-map";
import { IssueTable } from "@/components/dashboard/issue-table";
import { ItemList } from "@/components/dashboard/item-list";
import { MatchCard } from "@/components/dashboard/match-card";
import { PageHeading } from "@/components/dashboard/page-heading";
import { PulseStrip } from "@/components/dashboard/pulse-strip";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge } from "@/components/ui/badge";
import { demoActivity, demoIssues, demoLostItems, demoMatches } from "@/lib/demo-data";
import { requireRole } from "@/lib/session";

const actions = [
  { href: "/report", icon: Camera, label: "Report an issue", note: "Photo, location, review — under a minute" },
  { href: "/lost-found", icon: Compass, label: "Browse lost & found", note: "See the evidence behind each match" },
  { href: "/map", icon: MapPinned, label: "Explore campus", note: "Reports near your buildings" },
];

export default async function StudentDashboard() {
  const user = await requireRole("STUDENT");
  const myIssues = demoIssues.filter((issue) => issue.reportedBy === user.name);

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Student workspace"
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        description="Your reports, discoveries and the pulse of campus — in one place."
        aside={<Badge tone="neutral">Phase 1 · Demo preview</Badge>}
      />

      <PulseStrip
        label="Your campus pulse"
        items={[
          { label: "Active reports", value: myIssues.filter((issue) => issue.status !== "RESOLVED").length, note: "Across campus" },
          { label: "Lost items", value: demoLostItems.length, note: "2 unresolved" },
          { label: "Potential matches", value: demoMatches.length, note: "Check before claiming" },
          { label: "Campus reports", value: demoIssues.length, note: "Shared sample" },
        ]}
      />

      <section aria-labelledby="quick-actions">
        <SectionHeading id="quick-actions" eyebrow="Next step" title="Quick actions" />
        <div className="mt-4 grid divide-y divide-line border-y border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {actions.map(({ href, icon: Icon, label, note }, index) => (
            <a
              key={href}
              href={href}
              className="group flex min-h-[88px] items-center gap-3 px-4 py-4 transition-colors duration-150 hover:bg-sage/40"
            >
              <span className="self-start font-mono text-[10px] font-semibold text-pulse">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="rounded-[4px] border border-line bg-paper p-2 text-forest">
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold tracking-tight text-forest">{label}</span>
                <span className="mt-0.5 block text-[12px] leading-snug text-ink-soft">{note}</span>
              </span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-moss transition-colors duration-150 group-hover:text-forest"
                aria-hidden
              />
            </a>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-8">
          <IssueTable issues={myIssues} title="My recent reports" description="Search and filter your reports by status." />
          <ItemList items={demoLostItems} title="My lost & found reports" />
        </div>
        <div className="min-w-0 space-y-8">
          <div>
            <SectionHeading eyebrow="Spatial view" title="Campus activity" />
            <div className="mt-4">
              <CampusMap issues={demoIssues} compact />
            </div>
          </div>
          <div>
            <SectionHeading
              eyebrow="Discovery"
              title="Potential matches"
              aside={
                <Badge tone="warning">
                  <Sparkles className="mr-1 inline h-3 w-3" aria-hidden />Demo engine
                </Badge>
              }
            />
            <div className="mt-3 border-y border-line">
              {demoMatches.map((match) => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          </div>
          <ActivityFeed items={demoActivity} />
        </div>
      </div>
    </div>
  );
}
