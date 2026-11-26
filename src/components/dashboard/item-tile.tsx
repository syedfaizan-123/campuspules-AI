import { CreditCard, Droplet, Headphones, KeyRound, Package } from "lucide-react";

import { Badge, statusTone } from "@/components/ui/badge";
import type { DemoItem } from "@/lib/demo-data";

const visual: Record<string, { icon: typeof Package; wash: string; iconTone: string }> = {
  Electronics: { icon: Headphones, wash: "bg-evergreen", iconTone: "text-rail/90" },
  "ID card": { icon: CreditCard, wash: "bg-sage", iconTone: "text-forest/80" },
  Keys: { icon: KeyRound, wash: "bg-forest", iconTone: "text-rail/90" },
  "Personal item": { icon: Droplet, wash: "bg-pulse/40", iconTone: "text-forest/80" },
};

const swatches: Record<string, string> = {
  Black: "#173D32",
  Blue: "#73877A",
  Silver: "#DCE8DE",
  Red: "#C65B52",
};

export function ItemTile({ item }: { item: DemoItem }) {
  const { icon: Icon, wash, iconTone } = visual[item.category] ?? {
    icon: Package,
    wash: "bg-sage/60",
    iconTone: "text-forest/80",
  };

  return (
    <article className="group flex gap-4 border-t border-line py-4 first:border-t-0">
      <div
        className={`campus-grid relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-line ${wash}`}
        title="Photo pending — demo item"
      >
        <Icon className={`h-7 w-7 ${iconTone}`} strokeWidth={1.4} aria-hidden />
        <span
          className="absolute inset-x-0 bottom-0 h-1.5"
          style={{ backgroundColor: swatches[item.color] ?? "#73877A" }}
          aria-hidden
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
              {item.id} · {item.category}
            </p>
            <h3 className="mt-1 text-[16px] font-semibold leading-snug tracking-[-0.02em] text-forest">
              {item.name}
            </h3>
          </div>
          <Badge tone={statusTone(item.status)}>{item.status}</Badge>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-soft">
          <span>{item.location}</span>
          <span>{item.color}</span>
          <span className="font-mono text-[11px]">{item.date}</span>
        </div>
        <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.08em] text-moss">Photo pending</p>
      </div>
    </article>
  );
}
