import Link from "next/link";
import { AtSign, Bell, Building2, GraduationCap, Mail, ShieldCheck, Wrench } from "lucide-react";

import { PageHeading } from "@/components/dashboard/page-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/session";

const roleMeta = {
  STUDENT: {
    icon: GraduationCap,
    label: "Student",
    summary:
      "Report campus issues, follow their progress, and receive updates when the status changes.",
  },
  ADMIN: {
    icon: ShieldCheck,
    label: "Campus operations",
    summary:
      "Review reports, set priority, assign departments, record internal notes, and moderate the queue.",
  },
  MAINTENANCE: {
    icon: Wrench,
    label: "Maintenance",
    summary:
      "Work only on tasks assigned to you, record progress, pause with a reason, and resolve with proof.",
  },
} as const;

export default async function ProfilePage() {
  const user = await requireUser();
  const meta = roleMeta[user.role];
  const Icon = meta.icon;

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeading
        eyebrow="Account"
        title="My profile"
        description="Your account is read from the database on every request. Roles cannot be changed from the browser."
        aside={<Badge tone="info">Signed in</Badge>}
      />

      <Card>
        <CardHeader>
          <CardTitle>Account details</CardTitle>
          <Badge tone="neutral">{meta.label}</Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-[22px] border border-sage bg-sage/40 text-forest">
              <Icon className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="text-lg font-semibold tracking-tight text-forest">{user.name}</p>
              <p className="text-sm text-ink-soft">{meta.label}</p>
            </div>
          </div>

          <dl className="grid gap-4 border-t border-line pt-5 sm:grid-cols-2">
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-moss">
                <AtSign className="h-3 w-3" aria-hidden />
                Username
              </dt>
              <dd className="mt-1 text-sm text-forest">@{user.username}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-moss">
                <Mail className="h-3 w-3" aria-hidden />
                Email
              </dt>
              <dd className="mt-1 text-sm text-forest">{user.email}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-moss">Role</dt>
              <dd className="mt-1 text-sm text-forest">{meta.label}</dd>
            </div>
            <div>
              <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-moss">
                <Building2 className="h-3 w-3" aria-hidden />
                Department
              </dt>
              <dd className="mt-1 text-sm text-forest">{user.departmentName ?? "Not assigned"}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-moss">
                Access
              </dt>
              <dd className="mt-1 text-sm text-forest">{meta.summary}</dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3 border-t border-line pt-5">
            <Link
              href={user.role === "ADMIN" ? "/admin" : user.role === "MAINTENANCE" ? "/staff" : "/student"}
              className="inline-flex h-11 items-center gap-2 rounded-[14px] bg-forest px-4 text-sm font-medium text-paper transition-colors duration-150 hover:bg-forest/90"
            >
              Open workspace
            </Link>
            <Link
              href="/notifications"
              className="inline-flex h-11 items-center gap-2 rounded-[14px] border border-line bg-paper px-4 text-sm font-medium text-forest transition-colors duration-150 hover:bg-ivory"
            >
              <Bell className="h-4 w-4" aria-hidden />
              Notifications
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
