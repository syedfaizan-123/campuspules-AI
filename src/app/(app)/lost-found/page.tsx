import { ShieldCheck } from "lucide-react";

import { LostFoundBrowser } from "@/components/dashboard/lost-found-browser";
import { LostFoundImageBoard } from "@/components/dashboard/lost-found-image-board";
import { PageHeading } from "@/components/dashboard/page-heading";
import { Badge } from "@/components/ui/badge";

export default function LostFoundPage() {
  return (
    <div className="space-y-8">
      <PageHeading
        eyebrow="Discovery workspace"
        title="Lost & found"
        description="Browse what the campus has lost and found, preview item photos, and see why possible matches were suggested."
        aside={<Badge tone="neutral"><ShieldCheck className="mr-1 inline h-3 w-3" aria-hidden />Private by design</Badge>}
      />
      <LostFoundImageBoard />
      <LostFoundBrowser />
    </div>
  );
}
