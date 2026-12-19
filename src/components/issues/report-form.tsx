"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { AlertCircle, Camera, CheckCircle2, ImagePlus, Loader2, MapPin, X } from "lucide-react";

import { createIssueAction, type ActionState } from "@/app/actions/issues";
import { Button } from "@/components/ui/button";
import { preparePhotoForUpload } from "@/lib/client-images";
import { CATEGORY_META, ISSUE_CATEGORIES } from "@/lib/domain";

const fieldClass =
  "h-11 w-full rounded-[14px] border border-line bg-paper px-3 text-sm text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30";
const labelClass =
  "mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-moss";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-[11px] font-medium text-alert">{message}</p>;
}

export function ReportForm({ buildings }: { buildings: string[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(createIssueAction, {});
  const [photos, setPhotos] = useState<{ file: File; url: string }[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const photosRef = useRef(photos);
  photosRef.current = photos;
  const fieldErrors = state.fieldErrors ?? {};

  useEffect(() => {
    const current = photosRef.current;
    return () => {
      current.forEach((photo) => URL.revokeObjectURL(photo.url));
    };
  }, []);

  function syncInput(next: { file: File; url: string }[]) {
    if (!inputRef.current) return;
    const transfer = new DataTransfer();
    next.forEach((photo) => transfer.items.add(photo.file));
    inputRef.current.files = transfer.files;
  }

  async function replacePhotos(files: FileList | null) {
    const selected = Array.from(files ?? []).slice(0, 4);
    if (selected.length === 0) {
      photos.forEach((photo) => URL.revokeObjectURL(photo.url));
      setPhotos([]);
      syncInput([]);
      setPhotoError(null);
      return;
    }

    setPreparing(true);
    setPhotoError(null);
    const next: { file: File; url: string }[] = [];
    try {
      for (const file of selected) {
        const prepared = await preparePhotoForUpload(file);
        next.push({ file: prepared, url: URL.createObjectURL(prepared) });
      }
      photos.forEach((photo) => URL.revokeObjectURL(photo.url));
      setPhotos(next);
      syncInput(next);
    } catch (error) {
      next.forEach((photo) => URL.revokeObjectURL(photo.url));
      syncInput(photos);
      setPhotoError(
        error instanceof Error ? error.message : "The selected photos could not be prepared.",
      );
    } finally {
      setPreparing(false);
    }
  }

  function removePhoto(url: string) {
    URL.revokeObjectURL(url);
    const next = photos.filter((photo) => photo.url !== url);
    setPhotos(next);
    syncInput(next);
  }

  return (
    <form action={action} className="space-y-6">
      {state.error ? (
        <div
          role="alert"
          className="cp-rise flex items-start gap-2 rounded-[14px] border border-alert/40 bg-alert/10 px-3 py-2.5 text-[13px] text-alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{state.error}</span>
        </div>
      ) : null}

      <fieldset className="space-y-4">
        <legend className="flex items-center gap-2 pb-1 text-[15px] font-semibold tracking-tight text-forest">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest font-mono text-[10px] text-paper">
            1
          </span>
          What is wrong?
        </legend>

        <div>
          <label htmlFor="title" className={labelClass}>
            Title <span className="text-alert">*</span>
          </label>
          <input
            id="title"
            name="title"
            required
            minLength={5}
            maxLength={120}
            placeholder="e.g. Water leaking near the library stairs"
            className={fieldClass}
            aria-invalid={Boolean(fieldErrors.title)}
          />
          <FieldError message={fieldErrors.title} />
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            What did you notice? <span className="text-alert">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            required
            minLength={20}
            maxLength={2000}
            rows={5}
            placeholder="Describe the problem, how long it has been there, and anything that makes it urgent."
            className="w-full rounded-[14px] border border-line bg-paper px-3 py-2.5 text-sm leading-relaxed text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
            aria-invalid={Boolean(fieldErrors.description)}
          />
          <div className="flex items-center justify-between">
            <FieldError message={fieldErrors.description} />
            <p className="ml-auto mt-1 font-mono text-[10px] text-moss">20–2000 characters</p>
          </div>
        </div>

        <div>
          <label htmlFor="category" className={labelClass}>
            Category <span className="text-alert">*</span>
          </label>
          <select
            id="category"
            name="category"
            required
            defaultValue=""
            className={fieldClass}
            aria-invalid={Boolean(fieldErrors.category)}
          >
            <option value="" disabled>
              Choose the closest category
            </option>
            {ISSUE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_META[category].label}
              </option>
            ))}
          </select>
          <FieldError message={fieldErrors.category} />
        </div>
      </fieldset>

      <fieldset className="space-y-3 border-t border-line pt-5">
        <legend className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-forest">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest font-mono text-[10px] text-paper">
            2
          </span>
          Photos
        </legend>
        <p className="text-[12px] leading-relaxed text-ink-soft">
          Up to 4 photos. JPG, PNG or WebP, 5 MB each. Large photos are resized automatically for
          upload. Clear photos help the team find the problem faster.
        </p>

        <input
          ref={inputRef}
          id="photos"
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={preparing}
          className="sr-only"
          onChange={(event) => void replacePhotos(event.target.files)}
        />

        {photos.length === 0 ? (
          <label
            htmlFor="photos"
            className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-moss/60 bg-ivory px-4 py-5 text-center transition-colors duration-150 hover:border-forest hover:bg-sage/30"
          >
            <ImagePlus className="h-5 w-5 text-moss" aria-hidden />
            <span className="text-[13px] font-medium text-forest">Add photos</span>
            <span className="text-[11px] text-ink-soft">Optional, but strongly recommended</span>
          </label>
        ) : (
          <div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {photos.map((photo) => (
                <div key={photo.url} className="cp-pop relative overflow-hidden rounded-[12px] border border-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt="" className="h-24 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removePhoto(photo.url)}
                    className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-forest text-paper transition-colors duration-150 hover:bg-forest/90"
                    aria-label="Remove photo"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <label
              htmlFor="photos"
              className="mt-2 inline-flex min-h-10 cursor-pointer items-center gap-2 text-[12px] font-medium text-forest underline decoration-line underline-offset-4 hover:decoration-forest"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden />
              Change photos
            </label>
          </div>
        )}
        <FieldError message={photoError ?? fieldErrors.photos} />
      </fieldset>

      <fieldset className="space-y-4 border-t border-line pt-5">
        <legend className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-forest">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest font-mono text-[10px] text-paper">
            3
          </span>
          Where is it?
        </legend>

        <div>
          <label htmlFor="building" className={labelClass}>
            Building <span className="text-alert">*</span>
          </label>
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss"
              aria-hidden
            />
            <input
              id="building"
              name="building"
              required
              maxLength={120}
              list="campus-buildings"
              placeholder="Start typing a building"
              className={`${fieldClass} pl-9`}
              aria-invalid={Boolean(fieldErrors.building)}
            />
          </div>
          <datalist id="campus-buildings">
            {buildings.map((building) => (
              <option key={building} value={building} />
            ))}
          </datalist>
          <FieldError message={fieldErrors.building} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="area" className={labelClass}>
              Area or room name
            </label>
            <input
              id="area"
              name="area"
              maxLength={120}
              placeholder="e.g. 1st floor corridor"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="landmark" className={labelClass}>
              Nearest landmark
            </label>
            <input
              id="landmark"
              name="landmark"
              maxLength={160}
              placeholder="e.g. outside Lecture Hall 101"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="floor" className={labelClass}>
              Floor
            </label>
            <input
              id="floor"
              name="floor"
              maxLength={40}
              placeholder="Ground, 1st, 2nd…"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="room" className={labelClass}>
              Room number
            </label>
            <input
              id="room"
              name="room"
              maxLength={40}
              placeholder="e.g. 204"
              className={fieldClass}
            />
          </div>
        </div>
      </fieldset>

      <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-[11px] leading-relaxed text-ink-soft">
          Your report goes to campus operations. An automated first pass flags the likely category
          and urgency; a person confirms the priority before work is assigned.
        </p>
        <Button type="submit" size="lg" disabled={pending || preparing} className="w-full sm:w-auto">
          {pending || preparing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              {preparing ? "Preparing photos…" : "Submitting…"}
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" aria-hidden />
              Submit report
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
