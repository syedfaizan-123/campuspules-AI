import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { PageHeading } from "@/components/dashboard/page-heading";
import { LostItemForm } from "@/components/lost-found/lost-item-form";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/session";

export default async function NewLostItemPage() {
  await requireUser();

  return (
    <div className="max-w-3xl space-y-8">
      <Link
        href="/lost-found"
        className="inline-flex min-h-11 items-center gap-2 text-[13px] font-medium text-forest underline decoration-line underline-offset-4 transition-colors duration-150 hover:decoration-forest"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Back to lost &amp; found
      </Link>

      <PageHeading
        eyebrow="Lost & found"
        title="Post a lost item"
        description="Share a photo, a short description, where the item was last seen, the owner's name and a phone number so the campus community can help get it back."
        aside={<Badge tone="info">Live intake</Badge>}
      />

      <section className="border border-line bg-paper p-4 sm:p-6" aria-label="Lost item form">
        <LostItemForm />
      </section>
    </div>
  );
}
