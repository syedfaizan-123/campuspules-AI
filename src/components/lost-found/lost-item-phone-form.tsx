"use client";

import { useActionState, useEffect, useState } from "react";
import { CheckCircle2, Loader2, Pencil, Phone } from "lucide-react";

import { updateLostItemPhoneAction, type ActionState } from "@/app/actions/lost-found";

const inputClass =
  "h-10 w-full rounded-[14px] border border-line bg-paper px-3 text-sm text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30";
const primaryClass =
  "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-forest px-4 text-[12px] font-semibold text-paper transition-colors duration-150 hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-ivory";
const secondaryClass =
  "inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-line bg-paper px-3 text-[12px] font-medium text-forest transition-colors duration-150 hover:bg-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-ivory";

export function LostItemPhoneForm({
  itemId,
  currentPhone,
}: {
  itemId: string;
  currentPhone: string | null;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    updateLostItemPhoneAction,
    {},
  );
  const [editing, setEditing] = useState(!currentPhone);

  useEffect(() => {
    if (state.success && currentPhone) setEditing(false);
  }, [currentPhone, state.success]);

  if (!editing && currentPhone) {
    return (
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3">
        {state.success ? (
          <span role="status" className="inline-flex items-center gap-1.5 text-[12px] font-medium text-forest">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
            {state.success}
          </span>
        ) : null}
        <button type="button" onClick={() => setEditing(true)} className={secondaryClass}>
          <Pencil className="h-3.5 w-3.5" aria-hidden />
          Update phone number
        </button>
      </div>
    );
  }

  return (
    <div className="mt-3 border-t border-line/70 pt-3">
      {state.success ? (
        <p role="status" className="mb-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-forest">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
          {state.success}
        </p>
      ) : null}
      <form action={action} className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <input type="hidden" name="lostItemId" value={itemId} />
        <div className="min-w-0 flex-1">
          <label
            htmlFor={`owner-phone-${itemId}`}
            className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-moss"
          >
            {currentPhone ? "Update your phone number" : "Add your phone number"}
          </label>
          <input
            key={currentPhone ?? "new"}
            id={`owner-phone-${itemId}`}
            name="ownerPhone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            minLength={7}
            maxLength={20}
            defaultValue={currentPhone ?? ""}
            placeholder="e.g. +91 98765 43210"
            className={inputClass}
            aria-invalid={Boolean(state.fieldErrors?.ownerPhone)}
          />
          {state.fieldErrors?.ownerPhone ? (
            <p className="mt-1 text-[11px] font-medium text-alert">{state.fieldErrors.ownerPhone}</p>
          ) : null}
          <p className="mt-1 text-[11px] leading-relaxed text-ink-soft">
            Shown publicly on your lost item so finders can call you directly.
          </p>
        </div>
        <div className="flex items-center gap-2 sm:pt-[22px]">
          <button type="submit" disabled={pending} className={primaryClass}>
            {pending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <Phone className="h-3.5 w-3.5" aria-hidden />
            )}
            {currentPhone ? "Save phone" : "Add phone number"}
          </button>
          {currentPhone ? (
            <button
              type="button"
              onClick={() => setEditing(false)}
              className={secondaryClass}
              disabled={pending}
            >
              Cancel
            </button>
          ) : null}
        </div>
      </form>
      {state.error ? (
        <p role="alert" className="mt-2 text-[11px] font-medium text-alert">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}
