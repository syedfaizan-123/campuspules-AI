"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

import { confirmOwnerReceiptAction, type ActionState } from "@/app/actions/lost-found";

const primaryClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-forest px-4 text-[12px] font-semibold text-paper transition-colors duration-150 hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-ivory";
const secondaryClass =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-line bg-paper px-4 text-[12px] font-semibold text-forest transition-colors duration-150 hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-ivory";

export function OwnerReceiptConfirmation({ itemId }: { itemId: string }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <div className="mt-3 border-t border-line/70 pt-3">
        <button type="button" onClick={() => setConfirming(true)} className={primaryClass}>
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
          I Have Received the Item
        </button>
      </div>
    );
  }

  return (
    <OwnerReceiptConfirmForm
      itemId={itemId}
      onCancel={() => setConfirming(false)}
    />
  );
}

function OwnerReceiptConfirmForm({
  itemId,
  onCancel,
}: {
  itemId: string;
  onCancel: () => void;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    confirmOwnerReceiptAction,
    {},
  );

  return (
    <div className="mt-3 border-t border-line/70 pt-3">
      <div className="rounded-[14px] border border-line bg-ivory px-4 py-3">
        <p className="text-[12px] leading-relaxed text-ink-soft">
          Have you received your lost item? Please confirm only if the item has been returned to
          you.
        </p>
        <form action={action} className="mt-3 flex flex-wrap items-center gap-2">
          <input type="hidden" name="lostItemId" value={itemId} />
          <input type="hidden" name="receiptConfirmed" value="yes" />
          <button type="submit" disabled={pending} className={primaryClass}>
            {pending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
            )}
            {pending ? "Confirming..." : "Confirm"}
          </button>
          <button type="button" onClick={onCancel} disabled={pending} className={secondaryClass}>
            Cancel
          </button>
        </form>
        {state.error ? (
          <p role="alert" className="mt-2 text-[11px] font-medium text-alert">
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p
            role="status"
            className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-forest"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
            {state.success}
          </p>
        ) : null}
      </div>
    </div>
  );
}
