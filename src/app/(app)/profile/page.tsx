import { ClipboardList, GraduationCap, ShieldCheck, Wrench } from "lucide-react";

import { PageHeading } from "@/components/dashboard/page-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { demoUsers } from "@/lib/demo-data";
import { requireUser } from "@/lib/session";

const roleIcons = {
  STUDENT: GraduationCap,
  ADMIN: ShieldCheck,
  MAINTENANCE: Wrench,
};

export default async function ProfilePage() {
  const current = await requireUser();
  const user = demoUsers.find((candidate) => candidate.id === current.id) ?? current;
  const Icon = roleIcons[user.role];

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeading
        eyebrow="Account"
        title="My profile"
        description="Demo account details used by the role-based sign in."
        aside={<Badge tone="neutral">Phase 1 demo account</Badge>}
      />

      <Card>
        <CardHeader>
          <CardTitle>Account details</CardTitle>
          <Badge tone="info">{user.role}</Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-md border border-sage bg-sage/40 text-forest">
              <Icon className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="text-lg font-semibold tracking-tight text-forest">{user.name}</p>
              <p className="text-sm text-ink-soft">{user.title}</p>
            </div>
          </div>
          <dl className="grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-moss">Email</dt>
              <dd className="mt-1 text-sm text-forest">{user.email}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-moss">Role</dt>
              <dd className="mt-1 text-sm text-forest">{user.role}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-moss">Access summary</dt>
              <dd className="mt-1 text-sm text-forest">{user.detail}</dd>
            </div>
          </dl>
          <p className="flex items-start gap-2 rounded-[4px] border border-line bg-ivory p-3 text-xs leading-relaxed text-ink-soft">
            <ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-moss" aria-hidden />
            Phase 2 adds issue reporting, assignment and staff updates. This profile is read-only for now.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
