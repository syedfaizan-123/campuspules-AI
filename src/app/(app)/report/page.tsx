import Link from "next/link";
import { ArrowRight, Camera, ClipboardCheck, MapPin, ScanSearch, ShieldCheck } from "lucide-react";

import { PageHeading } from "@/components/dashboard/page-heading";
import { SectionHeading } from "@/components/dashboard/section-heading";
import { ReportForm } from "@/components/issues/report-form";
import { Badge } from "@/components/ui/badge";
import { getCampusBuildings } from "@/lib/issues";
import { requireRole } from "@/lib/session";

const steps = [
  {
    icon: Camera,
    title: "Describe and photograph",
    text: "A clear photo and a short description are enough. Location details help the team go straight to the right place.",
  },
  {
    icon: ScanSearch,
    title: "Automated first pass",
    text: "The server flags a likely category, department and urgency. This is a rule-based fallback, not a live AI model.",
  },
  {
    icon: ClipboardCheck,
    title: "Operations review",
    text: "Campus operations checks the report, sets the final priority and either approves or rejects it with a reason.",
  },
  {
    icon: ShieldCheck,
    title: "Track it to resolution",
    text: "Every status change, work note and completion photo appears on the report timeline.",
  },
];

export default async function ReportPage() {
  await requireRole("STUDENT");
  const buildings = await getCampusBuildings();

  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Student intake"
        title="Report a campus issue"
        description="Tell us what is broken, where it is, and how it affects campus. Reports go straight to the operations queue."
        aside={<Badge tone="info">Live intake</Badge>}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="border border-line bg-paper p-4 sm:p-6" aria-label="Issue report form">
          <ReportForm buildings={buildings} />
        </section>

        <aside className="space-y-6">
          <div>
            <SectionHeading eyebrow="Process" title="What happens next" />
            <ol className="mt-3">
              {steps.map(({ icon: Icon, title, text }, index) => (
                <li key={title} className="flex gap-3 border-b border-line py-4 last:border-b-0">
                  <span className="font-mono text-[10px] font-semibold text-pulse">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="flex items-center gap-2 text-[14px] font-semibold text-forest">
                      <Icon className="h-3.5 w-3.5 text-moss" aria-hidden />
                      {title}
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="border-l-2 border-pulse bg-paper px-4 py-3">
            <p className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              Location tip
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-ink-soft">
              Choose the building, then add the nearest landmark. Room numbers are optional if you
              are not sure.
            </p>
          </div>

          <Link
            href="/student"
            className="group inline-flex min-h-11 items-center gap-2 text-[13px] font-medium text-forest underline decoration-line underline-offset-4 hover:decoration-forest"
          >
            View my reports
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </aside>
      </div>
    </div>
  );
}
