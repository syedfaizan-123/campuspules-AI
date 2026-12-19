import {
  Backpack,
  BookOpen,
  CreditCard,
  Headphones,
  KeyRound,
  Package,
  Shirt,
  Wallet,
} from "lucide-react";

import { Badge, statusTone } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import { itemCategoryLabel, lostItemImageSrc, type LostItemView } from "@/lib/lost-found";

const visual: Record<string, { icon: typeof Package; wash: string; iconTone: string }> = {
  ELECTRONICS: { icon: Headphones, wash: "bg-evergreen", iconTone: "text-rail/90" },
  ID: { icon: CreditCard, wash: "bg-sage", iconTone: "text-forest/80" },
  KEYS: { icon: KeyRound, wash: "bg-forest", iconTone: "text-rail/90" },
  WALLET: { icon: Wallet, wash: "bg-pulse/40", iconTone: "text-forest/80" },
  BAG: { icon: Backpack, wash: "bg-sage/60", iconTone: "text-forest/80" },
  BOOK: { icon: BookOpen, wash: "bg-sage/60", iconTone: "text-forest/80" },
  CLOTHING: { icon: Shirt, wash: "bg-pulse/40", iconTone: "text-forest/80" },
};

function itemStatusLabel(status: string) {
  const words = status.toLowerCase().replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function ItemTile({ item }: { item: LostItemView }) {
  const { icon: Icon, wash, iconTone } = visual[item.category] ?? {
    icon: Package,
    wash: "bg-sage/60",
    iconTone: "text-forest/80",
  };
  const src = lostItemImageSrc(item);

  return (
    <article className="group flex gap-4 border-t border-line py-4 first:border-t-0">
      <div
        className={`relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-line ${
          src ? "bg-sage/30" : `campus-grid ${wash}`
        }`}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={item.name} className="h-full w-full object-cover" />
        ) : (
          <Icon className={`h-7 w-7 ${iconTone}`} strokeWidth={1.4} aria-hidden />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
              {itemCategoryLabel(item.category)}
            </p>
            <h3 className="mt-1 text-[16px] font-semibold leading-snug tracking-[-0.02em] text-forest">
              {item.name}
            </h3>
          </div>
          <Badge tone={statusTone(item.status)}>{itemStatusLabel(item.status)}</Badge>
        </div>
        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">{item.description}</p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-soft">
          <span>{item.lastSeenLocation}</span>
          <span>Owner: {item.ownerName}</span>
          <span className="font-mono text-[11px]">{formatDate(item.dateLost)}</span>
        </div>
      </div>
    </article>
  );
}
