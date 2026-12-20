"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  PauseCircle,
  PlayCircle,
  Wrench,
  XCircle,
} from "lucide-react";
import type { IssueStatus } from "@prisma/client";

import { staffIssueAction, type ActionState } from "@/app/actions/issues";
import { Button } from "@/components/ui/button";
import { preparePhotoForUpload } from "@/lib/client-images";
import { formatDate } from "@/lib/format";

const areaClass =
  "w-full rounded-[14px] border border-line bg-paper px-3 py-2.5 text-sm leading-relaxed text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30";
const labelClass =
  "mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss";

function Feedback({ state }: { state: ActionState }) {
  if (!state.error && !state.success) return null;
  const error = Boolean(state.error);
  return (
    <p
      role={error ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-[14px] border px-3 py-2 text-[12px] ${
        error
          ? "border-alert/40 bg-alert/10 text-alert"
          : "border-forest/30 bg-sage/40 text-forest"
      }`}
    >
      {error ? (
        <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
      ) : (
        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
      )}
      {state.error ?? state.success}
    </p>
  );
}

export function StaffIssueActions({
  issueId,
  status,
  dueDate,
}: {
  issueId: string;
  status: IssueStatus;
  dueDate: string | null;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(staffIssueAction, {});
  const [preparingPhotos, setPreparingPhotos] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const canResolve = status === "IN_PROGRESS" || status === "ON_HOLD";
  const canHold = status === "IN_PROGRESS";

  async function prepareCompletionPhotos(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []).slice(0, 3);
    if (files.length === 0) {
      setPhotoError(null);
      return;
    }

    setPreparingPhotos(true);
    setPhotoError(null);
    try {
      const prepared = [];
      for (const file of files) prepared.push(await preparePhotoForUpload(file));
      const transfer = new DataTransfer();
      prepared.forEach((file) => transfer.items.add(file));
      input.files = transfer.files;
    } catch (error) {
      input.value = "";
      setPhotoError(
        error instanceof Error ? error.message : "The selected photos could not be prepared.",
      );
    } finally {
      setPreparingPhotos(false);
    }
  }

  return (
    <div className="space-y-4 p-4 sm:p-5">
      {dueDate ? (
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-moss">
          Due {formatDate(dueDate)}
        </p>
      ) : null}

      <Feedback state={state} />

      {status === "ASSIGNED" ? (
        <form action={action} className="space-y-2">
          <input type="hidden" name="issueId" value={issueId} />
          <input type="hidden" name="action" value="start" />
          <label htmlFor="start-note" className={labelClass}>
            Work note (optional)
          </label>
          <textarea
            id="start-note"
            name="note"
            rows={2}
            maxLength={1200}
            placeholder="When are you heading to the location?"
            className={areaClass}
          />
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <PlayCircle className="h-4 w-4" aria-hidden />
            )}
            Accept and start work
          </Button>
        </form>
      ) : null}

      {status === "ON_HOLD" ? (
        <form action={action} className="space-y-2">
          <input type="hidden" name="issueId" value={issueId} />
          <input type="hidden" name="action" value="resume" />
          <label htmlFor="resume-note" className={labelClass}>
            Resume note (optional)
          </label>
          <textarea
            id="resume-note"
            name="note"
            rows={2}
            maxLength={1200}
            placeholder="What changed? e.g. replacement part received."
            className={areaClass}
          />
          <Button type="submit" size="sm" variant="secondary" disabled={pending}>
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <PlayCircle className="h-4 w-4" aria-hidden />
            )}
            Resume work
          </Button>
        </form>
      ) : null}

      {canHold ? (
        <form action={action} className="space-y-2 border-t border-line pt-4">
          <input type="hidden" name="issueId" value={issueId} />
          <input type="hidden" name="action" value="hold" />
          <label htmlFor="hold-note" className={labelClass}>
            Why is work paused? <span className="text-alert">*</span>
          </label>
          <textarea
            id="hold-note"
            name="note"
            rows={2}
            maxLength={1200}
            required
            minLength={10}
            placeholder="e.g. Waiting for a replacement cartridge from stores."
            className={areaClass}
          />
          <Button type="submit" size="sm" variant="secondary" disabled={pending}>
            <PauseCircle className="h-4 w-4" aria-hidden />
            Put on hold
          </Button>
        </form>
      ) : null}

      {canResolve ? (
        <form action={action} className="space-y-2.5 border-t border-line pt-4">
          <input type="hidden" name="issueId" value={issueId} />
          <input type="hidden" name="action" value="resolve" />
          <p className="flex items-center gap-2 text-[13px] font-semibold text-forest">
            <Wrench className="h-4 w-4 text-moss" aria-hidden />
            Complete the task
          </p>
          <div>
            <label htmlFor="resolve-note" className={labelClass}>
              What was fixed? <span className="text-alert">*</span>
            </label>
            <textarea
              id="resolve-note"
              name="note"
              rows={3}
              maxLength={1200}
              required
              minLength={10}
              placeholder="Describe the repair, parts used, and how you checked it works."
              className={areaClass}
            />
          </div>
          <div>
            <label htmlFor="completion-photos" className={labelClass}>
              Completion photos (optional, up to 3)
            </label>
            <label
              htmlFor="completion-photos"
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-[14px] border border-dashed border-moss/60 bg-ivory px-3 text-[12px] text-ink-soft transition-colors duration-150 hover:border-forest hover:bg-sage/30"
            >
              <ImagePlus className="h-4 w-4 text-moss" aria-hidden />
              Attach photos of the finished work
            </label>
            <input
              id="completion-photos"
              name="photos"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={preparingPhotos}
              className="sr-only"
              onChange={(event) => void prepareCompletionPhotos(event)}
            />
            {preparingPhotos ? (
              <p role="status" className="mt-1 text-[11px] text-ink-soft">
                Preparing photos…
              </p>
            ) : null}
            {photoError ? (
              <p role="alert" className="mt-1 text-[11px] font-medium text-alert">
                {photoError}
              </p>
            ) : null}
          </div>
          <Button type="submit" size="sm" disabled={pending || preparingPhotos}>
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <CheckCircle2 className="h-4 w-4" aria-hidden />
            )}
            Mark resolved
          </Button>
        </form>
      ) : null}

      {status === "RESOLVED" ? (
        <p className="text-[12px] text-ink-soft">This task is complete. No further action is needed.</p>
      ) : null}
    </div>
  );
}
