import { PackageSearch } from "lucide-react";

import { Badge, statusTone } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { DemoItem } from "@/lib/demo-data";

export function ItemList({ items, title }: { items: DemoItem[]; title: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-moss">
          {items.length} records
        </span>
      </CardHeader>
      <CardContent className="space-y-0">
        {items.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="No item reports yet"
            description="Lost and found reports will appear here."
          />
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-3 first:border-0 first:pt-0"
            >
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-forest">{item.name}</p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wide text-moss">
                  {item.category} · {item.color} · {item.location}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-moss">{item.date}</span>
                <Badge tone={statusTone(item.status)}>{item.status}</Badge>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
