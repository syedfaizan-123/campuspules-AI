import { Camera, MapPin, ScanSearch } from "lucide-react";

import { PageHeading } from "@/components/dashboard/page-heading";
import { ReportFlow } from "@/components/dashboard/report-flow";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge } from "@/components/ui/badge";

export default function ReportPage() {
  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Student actions"
        title="Report a campus issue"
        description="Photo, description, location, suggestion, review — one short flow."
        aside={<Badge tone="neutral">Design preview</Badge>}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ReportFlow />
        <div>
          <SectionHeading eyebrow="Process" title="How it works" />
          <div className="mt-3">
            {[
              { icon: Camera, title: "Show the problem", text: "One clear photo is usually enough for the team to triage." },
              { icon: MapPin, title: "Pin the place", text: "Choose the nearest building; exact rooms can go in the notes." },
              { icon: ScanSearch, title: "Check the suggestion", text: "Category and priority are previews until the live classifier is connected." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-3 border-b border-line py-4">
                <span className="h-fit rounded-[3px] border border-line bg-paper p-2 text-forest">
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-forest">{title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
