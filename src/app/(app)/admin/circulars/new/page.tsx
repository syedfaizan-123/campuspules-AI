import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { CircularForm } from "@/components/circulars/circular-form";
import { PageHeading } from "@/components/dashboard/page-heading";
import { Badge } from "@/components/ui/badge";
import { requireRole } from "@/lib/session";

export default async function NewCircularPage() {
  await requireRole("ADMIN");

  return (
    <div className="space-y-8">
      <Link
        href="/admin/circulars"
        className="inline-flex min-h-11 items-center gap-2 text-[13px] font-medium text-forest underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Back to circular management
      </Link>

      <PageHeading
        eyebrow="Campus operations"
        title="Create new circular"
        description="Publish a text announcement, an image or poster only, or combine both. Save as draft to keep working, or publish to notify every active student."
        aside={<Badge tone="info">Live intake</Badge>}
      />

      <section className="border border-line bg-paper p-4 sm:p-6" aria-label="New circular form">
        <CircularForm />
      </section>
    </div>
  );
}
