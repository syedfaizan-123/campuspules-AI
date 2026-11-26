import { Layers3, MapPinned } from "lucide-react";

import { CampusMap } from "@/components/dashboard/campus-map";
import { PageHeading } from "@/components/dashboard/page-heading";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge } from "@/components/ui/badge";
import { demoIssues } from "@/lib/demo-data";

export default function MapPage() {
  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Spatial workspace"
        title="Campus map"
        description="See what is happening where. Select any marker to inspect the report behind it."
        aside={<Badge tone="neutral">Schematic · demo data</Badge>}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <CampusMap issues={demoIssues} />
        <aside className="space-y-6">
          <div>
            <SectionHeading
              eyebrow="Legend"
              title="Reading the map"
              aside={<Layers3 className="h-4 w-4 text-pulse" aria-hidden />}
            />
            <ol className="mt-3">
              {[
                ["01", "Colour", "Orange/red markers are high or critical; forest is standard; sage is resolved."],
                ["02", "Location", "Markers snap to the nearest campus building in the sample dataset."],
                ["03", "Detail", "Select a marker for its complaint ID, priority and current status."],
              ].map(([number, label, text]) => (
                <li key={number} className="flex gap-3 border-b border-line py-3">
                  <span className="font-mono text-[10px] text-pulse">{number}</span>
                  <div>
                    <p className="text-[14px] font-semibold text-forest">{label}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <p className="flex items-start gap-2 border-l-2 border-pulse bg-paper/60 px-4 py-3 text-[13px] leading-relaxed text-ink-soft">
            <MapPinned className="mt-0.5 h-4 w-4 shrink-0 text-moss" aria-hidden />
            Heatmaps and recurring-issue layers need accumulated real reports; they arrive with live campus data in Phase 2.
          </p>
        </aside>
      </div>
    </div>
  );
}
