import { ClipboardList, PackageSearch, Sparkles, UserRound } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DemoActivity } from "@/lib/demo-data";

const icons = {
  issue: ClipboardList,
  item: PackageSearch,
  match: Sparkles,
  user: UserRound,
};

export function ActivityFeed({ items }: { items: DemoActivity[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Campus pulse</CardTitle>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-moss">Recent activity</span>
      </CardHeader>
      <CardContent className="space-y-0">
        {items.map((item) => {
          const Icon = icons[item.kind];
          return (
            <div key={item.id} className="flex items-start gap-3 border-t border-line py-3 first:border-0 first:pt-0">
              <span className="mt-0.5 rounded-[12px] border border-line bg-ivory p-1.5 text-forest">
                <Icon className="h-3.5 w-3.5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] leading-snug text-forest">{item.text}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-wide text-moss">{item.time}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
