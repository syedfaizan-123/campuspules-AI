import Link from "next/link";
import {
  Backpack,
  BookOpen,
  CreditCard,
  Headphones,
  KeyRound,
  Package,
  Phone,
  ShieldCheck,
  Shirt,
  Wallet,
} from "lucide-react";

import { Badge, statusTone } from "@/components/ui/badge";
import { LostItemPhoneForm } from "@/components/lost-found/lost-item-phone-form";
import { OwnerReceiptConfirmation } from "@/components/lost-found/owner-receipt-confirmation";
import { formatDate, formatDateTime } from "@/lib/format";
import {
  itemCategoryLabel,
  itemStatusLabel,
  lostItemImageSrc,
  phoneHref,
  type LostItemView,
} from "@/lib/lost-found";

const visual: Record<string, { icon: typeof Package; wash: string; iconTone: string }> = {
  ELECTRONICS: { icon: Headphones, wash: "bg-evergreen", iconTone: "text-rail/90" },
  ID: { icon: CreditCard, wash: "bg-sage", iconTone: "text-forest/80" },
  KEYS: { icon: KeyRound, wash: "bg-forest", iconTone: "text-rail/90" },
  WALLET: { icon: Wallet, wash: "bg-pulse/40", iconTone: "text-forest/80" },
  BAG: { icon: Backpack, wash: "bg-sage/60", iconTone: "text-forest/80" },
  BOOK: { icon: BookOpen, wash: "bg-sage/60", iconTone: "text-forest/80" },
  CLOTHING: { icon: Shirt, wash: "bg-pulse/40", iconTone: "text-forest/80" },
};

const actionClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-line bg-paper px-4 text-[12px] font-semibold text-forest transition-colors duration-150 hover:bg-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-ivory";
const primaryActionClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-forest px-4 text-[12px] font-semibold text-paper transition-colors duration-150 hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-ivory";

export function ItemTile({
  item,
  currentUserId,
  isAdmin,
}: {
  item: LostItemView;
  currentUserId: string;
  isAdmin: boolean;
}) {
  const { icon: Icon, wash, iconTone } = visual[item.category] ?? {
    icon: Package,
    wash: "bg-sage/60",
    iconTone: "text-forest/80",
  };
  const src = lostItemImageSrc(item);
  const isOwner = item.ownerId === currentUserId;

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
          {item.color ? <span>Colour: {item.color}</span> : null}
          {item.brand ? <span>Brand: {item.brand}</span> : null}
          <span className="font-mono text-[11px]">{formatDate(item.dateLost)}</span>
        </div>

        {item.status === "RETURNED" && item.returnDetail ? (
          <div className="mt-3 border-t border-line/70 pt-3">
            {item.returnDetail.method === "ADMIN_HANDOVER" ? (
              <>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Handover confirmed
                </p>
                <dl className="mt-2 grid gap-x-4 gap-y-1.5 text-[12px] text-ink-soft sm:grid-cols-2">
                  <div>
                    <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      Item name:
                    </dt>{" "}
                    <dd className="inline">{item.name}</dd>
                  </div>
                  <div>
                    <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      Category:
                    </dt>{" "}
                    <dd className="inline">{itemCategoryLabel(item.category)}</dd>
                  </div>
                  <div>
                    <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      Owner:
                    </dt>{" "}
                    <dd className="inline">{item.returnDetail.ownerName}</dd>
                  </div>
                  <div>
                    <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      Department:
                    </dt>{" "}
                    <dd className="inline">{item.returnDetail.departmentName ?? "Not specified"}</dd>
                  </div>
                  <div>
                    <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      Handover date and time:
                    </dt>{" "}
                    <dd className="inline">{formatDateTime(item.returnDetail.handoverAt)}</dd>
                  </div>
                  <div>
                    <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      Confirmed by:
                    </dt>{" "}
                    <dd className="inline">{item.returnDetail.adminName}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      Remarks:
                    </dt>{" "}
                    <dd className="inline whitespace-pre-line">
                      {item.returnDetail.remarks || "No remarks"}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      Status:
                    </dt>{" "}
                    <dd className="inline font-semibold text-forest">RETURNED TO OWNER</dd>
                  </div>
                </dl>
              </>
            ) : (
              <>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss">
                  Owner confirmed receipt
                </p>
                <dl className="mt-2 grid gap-x-4 gap-y-1.5 text-[12px] text-ink-soft sm:grid-cols-2">
                  {isAdmin ? (
                    <div>
                      <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                        Owner:
                      </dt>{" "}
                      <dd className="inline">{item.returnDetail.ownerName}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      Return method:
                    </dt>{" "}
                    <dd className="inline">Direct return (confirmed by owner)</dd>
                  </div>
                  <div>
                    <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      Confirmed on:
                    </dt>{" "}
                    <dd className="inline">{formatDateTime(item.returnDetail.confirmedAt)}</dd>
                  </div>
                  {isOwner && !isAdmin ? (
                    <div className="sm:col-span-2">
                      <p className="text-[12px] leading-relaxed text-ink-soft">
                        You confirmed that you received this item directly.
                      </p>
                    </div>
                  ) : null}
                  <div>
                    <dt className="inline font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      Status:
                    </dt>{" "}
                    <dd className="inline font-semibold text-forest">RETURNED TO OWNER</dd>
                  </div>
                </dl>
              </>
            )}
          </div>
        ) : null}

        {item.status !== "RETURNED" ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3">
            {item.ownerPhone ? (
              <>
                <span className="mr-1 text-[12px] font-medium text-forest">
                  Owner phone: {item.ownerPhone}
                </span>
                <a href={phoneHref(item.ownerPhone)} className={primaryActionClass}>
                  <Phone className="h-3.5 w-3.5" aria-hidden />
                  Contact owner
                </a>
              </>
            ) : (
              <span className="mr-1 text-[12px] text-ink-soft">Owner phone not provided</span>
            )}
            {!isAdmin ? (
              <Link href={`/lost-found/found?lostItemId=${item.id}`} className={actionClass}>
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                Report to admin
              </Link>
            ) : null}
          </div>
        ) : null}
        {item.status !== "RETURNED" && isOwner && !item.returnDetail ? (
          <OwnerReceiptConfirmation itemId={item.id} />
        ) : null}
        {item.status !== "RETURNED" && isOwner ? (
          <LostItemPhoneForm itemId={item.id} currentPhone={item.ownerPhone} />
        ) : null}
      </div>
    </article>
  );
}
