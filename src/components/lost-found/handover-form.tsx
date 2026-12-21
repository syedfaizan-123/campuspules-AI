"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

import { confirmHandoverAction, type ActionState } from "@/app/actions/lost-found";

const inputClass =
  "h-11 w-full rounded-[14px] border border-line bg-paper px-3 text-sm text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30";
const labelClass =
  "mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-moss";
const secondaryClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-line bg-paper px-4 text-[12px] font-medium text-forest transition-colors duration-150 hover:bg-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-ivory";

export type HandoverLostReportOption = {
  id: string;
  name: string;
  ownerName: string;
  ownerDepartment: string | null;
};

export function HandoverForm({
  foundItem,
  lostReports,
  adminName,
  defaultHandoverAt,
}: {
  foundItem: { id: string; name: string; categoryLabel: string };
  lostReports: HandoverLostReportOption[];
  adminName: string;
  defaultHandoverAt: string;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    confirmHandoverAction,
    {},
  );
  const [selectedLostId, setSelectedLostId] = useState(lostReports[0]?.id ?? "");
  const selectedLost =
    lostReports.find((report) => report.id === selectedLostId) ?? null;
  const [departmentName, setDepartmentName] = useState(
    selectedLost?.ownerDepartment ?? "",
  );

  function selectLostReport(nextId: string) {
    setSelectedLostId(nextId);
    const next = lostReports.find((report) => report.id === nextId);
    setDepartmentName(next?.ownerDepartment ?? "");
  }

  if (lostReports.length === 0) {
    return (
      <div className="border border-dashed border-line bg-paper px-4 py-8 text-center">
        <CheckCircle2 className="mx-auto h-5 w-5 text-moss" aria-hidden />
        <p className="mt-2 text-[13px] font-medium text-forest">
          No linked lost report is available
        </p>
        <p className="mt-0.5 text-[12px] text-ink-soft">
          A handover can only be confirmed against a lost report linked to this found item.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="foundItemId" value={foundItem.id} />

      {state.error ? (
        <div
          role="alert"
          className="cp-rise flex items-start gap-2 rounded-[14px] border border-alert/40 bg-alert/10 px-3 py-2.5 text-[13px] text-alert"
        >
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="handover-item-name" className={labelClass}>
            Item name
          </label>
          <input
            id="handover-item-name"
            value={foundItem.name}
            readOnly
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="handover-category" className={labelClass}>
            Item category
          </label>
          <input
            id="handover-category"
            value={foundItem.categoryLabel}
            readOnly
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="handover-lost-report" className={labelClass}>
            Owner&apos;s lost report <span className="text-alert">*</span>
          </label>
          <select
            id="handover-lost-report"
            name="lostItemId"
            required
            value={selectedLostId}
            onChange={(event) => selectLostReport(event.target.value)}
            className={inputClass}
            aria-invalid={Boolean(state.fieldErrors?.lostItemId)}
          >
            {lostReports.map((report) => (
              <option key={report.id} value={report.id}>
                {report.ownerName} — {report.name}
              </option>
            ))}
          </select>
          {state.fieldErrors?.lostItemId ? (
            <p className="mt-1 text-[11px] font-medium text-alert">
              {state.fieldErrors.lostItemId}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="handover-owner-name" className={labelClass}>
            Owner&apos;s name
          </label>
          <input
            id="handover-owner-name"
            value={selectedLost?.ownerName ?? ""}
            readOnly
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="handover-department" className={labelClass}>
            Department <span className="text-alert">*</span>
          </label>
          <input
            id="handover-department"
            name="departmentName"
            required
            minLength={2}
            maxLength={120}
            value={departmentName}
            onChange={(event) => setDepartmentName(event.target.value)}
            placeholder="e.g. Computer Science"
            className={inputClass}
            aria-invalid={Boolean(state.fieldErrors?.departmentName)}
          />
          {state.fieldErrors?.departmentName ? (
            <p className="mt-1 text-[11px] font-medium text-alert">
              {state.fieldErrors.departmentName}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="handover-admin-name" className={labelClass}>
            Admin name
          </label>
          <input
            id="handover-admin-name"
            value={adminName}
            readOnly
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="handover-at" className={labelClass}>
          Handover date and time <span className="text-alert">*</span>
        </label>
        <input
          id="handover-at"
          name="handoverAt"
          type="datetime-local"
          required
          defaultValue={defaultHandoverAt}
          className={inputClass}
          aria-invalid={Boolean(state.fieldErrors?.handoverAt)}
        />
        {state.fieldErrors?.handoverAt ? (
          <p className="mt-1 text-[11px] font-medium text-alert">
            {state.fieldErrors.handoverAt}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="handover-remarks" className={labelClass}>
          Remarks{" "}
          <span className="font-normal normal-case tracking-normal text-moss">(optional)</span>
        </label>
        <textarea
          id="handover-remarks"
          name="remarks"
          rows={3}
          maxLength={500}
          placeholder="Add any notes about the handover."
          className="w-full rounded-[14px] border border-line bg-paper px-3 py-2.5 text-sm leading-relaxed text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
        />
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-[14px] border border-line bg-ivory px-4 py-3">
        <input
          type="checkbox"
          name="physicalReturnConfirmed"
          value="yes"
          required
          className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--forest)]"
        />
        <span className="text-[12px] leading-relaxed text-ink-soft">
          I confirm that the physical item has actually been returned to the owner.
        </span>
      </label>

      <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href={`/lost-found/found-reports/${foundItem.id}`}
          className={secondaryClass}
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-forest px-5 text-[12px] font-semibold text-paper transition-colors duration-150 hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <CheckCircle2 className="h-4 w-4" aria-hidden />
          )}
          {pending ? "Confirming…" : "Confirm Handover"}
        </button>
      </div>
    </form>
  );
}
