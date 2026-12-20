"use client";

import { useActionState, useEffect, useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, Camera, CheckCircle2, ImagePlus, Loader2, X } from "lucide-react";

import { createLostItemAction, type ActionState } from "@/app/actions/lost-found";
import { Button } from "@/components/ui/button";
import { preparePhotoForUpload } from "@/lib/client-images";
import { ITEM_CATEGORIES, ITEM_CATEGORY_LABELS } from "@/lib/lost-found";

const fieldClass =
  "h-11 w-full rounded-[14px] border border-line bg-paper px-3 text-sm text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30";
const labelClass =
  "mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-moss";

type FormValues = {
  name: string;
  category: string;
  description: string;
  color: string;
  brand: string;
  lastSeenLocation: string;
  ownerName: string;
  ownerPhone: string;
  dateLost: string;
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-[11px] font-medium text-alert">{message}</p>;
}

export function LostItemForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    createLostItemAction,
    {},
  );
  const today = new Date().toLocaleDateString("en-CA");
  const [values, setValues] = useState<FormValues>({
    name: "",
    category: "",
    description: "",
    color: "",
    brand: "",
    lastSeenLocation: "",
    ownerName: "",
    ownerPhone: "",
    dateLost: today,
  });
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef(photo);
  photoRef.current = photo;
  const categoryRef = useRef<HTMLSelectElement>(null);
  const categoryValueRef = useRef(values.category);
  categoryValueRef.current = values.category;
  const fieldErrors = state.fieldErrors ?? {};

  function syncPhotoInput(next: { file: File; url: string } | null) {
    if (!inputRef.current) return;
    const transfer = new DataTransfer();
    if (next) transfer.items.add(next.file);
    inputRef.current.files = transfer.files;
  }

  useEffect(() => {
    return () => {
      const current = photoRef.current;
      if (current) URL.revokeObjectURL(current.url);
    };
  }, []);

  // React resets form fields when a form action runs. Controlled values above
  // survive that reset, but the category select can stay on the placeholder in
  // the DOM because its value prop did not change; restore it alongside the
  // selected file once the action returns so a retry submits what is shown.
  useEffect(() => {
    syncPhotoInput(photoRef.current);
    if (categoryRef.current) categoryRef.current.value = categoryValueRef.current;
  }, [state]);

  function updateValue(
    name: keyof FormValues,
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    const next = event.target.value;
    setValues((current) => ({ ...current, [name]: next }));
  }

  async function replacePhoto(file: File | undefined) {
    if (!file) {
      if (photo) URL.revokeObjectURL(photo.url);
      setPhoto(null);
      syncPhotoInput(null);
      setPhotoError(null);
      return;
    }

    setPreparing(true);
    setPhotoError(null);
    try {
      const prepared = await preparePhotoForUpload(file);
      const next = { file: prepared, url: URL.createObjectURL(prepared) };
      if (photo) URL.revokeObjectURL(photo.url);
      setPhoto(next);
      syncPhotoInput(next);
    } catch (error) {
      syncPhotoInput(photo);
      setPhotoError(
        error instanceof Error ? error.message : "The selected photo could not be prepared.",
      );
    } finally {
      setPreparing(false);
    }
  }

  function removePhoto() {
    if (photo) URL.revokeObjectURL(photo.url);
    setPhoto(null);
    syncPhotoInput(null);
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
          Item details
        </legend>

        <div>
          <label htmlFor="name" className={labelClass}>
            Item name <span className="text-alert">*</span>
          </label>
          <input
            id="name"
            name="name"
            required
            minLength={2}
            maxLength={120}
            placeholder="e.g. Black backpack with a red keychain"
            value={values.name}
            onChange={(event) => updateValue("name", event)}
            className={fieldClass}
            aria-invalid={Boolean(fieldErrors.name)}
          />
          <FieldError message={fieldErrors.name} />
        </div>

        <div>
          <label htmlFor="category" className={labelClass}>
            Category <span className="text-alert">*</span>
          </label>
          <select
            ref={categoryRef}
            id="category"
            name="category"
            required
            value={values.category}
            onChange={(event) => updateValue("category", event)}
            className={fieldClass}
            aria-invalid={Boolean(fieldErrors.category)}
          >
            <option value="" disabled>
              Choose the closest category
            </option>
            {ITEM_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {ITEM_CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
          <FieldError message={fieldErrors.category} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="color" className={labelClass}>
              Colour <span className="font-normal normal-case tracking-normal text-moss">(optional)</span>
            </label>
            <input
              id="color"
              name="color"
              maxLength={60}
              placeholder="e.g. Black"
              value={values.color}
              onChange={(event) => updateValue("color", event)}
              className={fieldClass}
              aria-invalid={Boolean(fieldErrors.color)}
            />
            <FieldError message={fieldErrors.color} />
          </div>
          <div>
            <label htmlFor="brand" className={labelClass}>
              Brand <span className="font-normal normal-case tracking-normal text-moss">(optional)</span>
            </label>
            <input
              id="brand"
              name="brand"
              maxLength={60}
              placeholder="e.g. Wildcraft"
              value={values.brand}
              onChange={(event) => updateValue("brand", event)}
              className={fieldClass}
              aria-invalid={Boolean(fieldErrors.brand)}
            />
            <FieldError message={fieldErrors.brand} />
          </div>
        </div>

        <div>
          <label htmlFor="description" className={labelClass}>
            Description <span className="text-alert">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            required
            minLength={10}
            maxLength={1000}
            rows={4}
            placeholder="Describe the item, any identifying marks, and what else was with it."
            value={values.description}
            onChange={(event) => updateValue("description", event)}
            className="w-full rounded-[14px] border border-line bg-paper px-3 py-2.5 text-sm leading-relaxed text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
            aria-invalid={Boolean(fieldErrors.description)}
          />
          <div className="flex items-center justify-between">
            <FieldError message={fieldErrors.description} />
            <p className="ml-auto mt-1 font-mono text-[10px] text-moss">10–1000 characters</p>
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4 border-t border-line pt-5">
        <legend className="flex items-center gap-2 pb-1 text-[15px] font-semibold tracking-tight text-forest">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest font-mono text-[10px] text-paper">
            2
          </span>
          Last seen &amp; owner
        </legend>

        <div>
          <label htmlFor="lastSeenLocation" className={labelClass}>
            Last seen location <span className="text-alert">*</span>
          </label>
          <input
            id="lastSeenLocation"
            name="lastSeenLocation"
            required
            minLength={2}
            maxLength={160}
            placeholder="e.g. Library, 2nd floor near the stairs"
            value={values.lastSeenLocation}
            onChange={(event) => updateValue("lastSeenLocation", event)}
            className={fieldClass}
            aria-invalid={Boolean(fieldErrors.lastSeenLocation)}
          />
          <FieldError message={fieldErrors.lastSeenLocation} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ownerName" className={labelClass}>
              Owner name <span className="text-alert">*</span>
            </label>
            <input
              id="ownerName"
              name="ownerName"
              required
              minLength={2}
              maxLength={120}
              autoComplete="name"
              placeholder="e.g. Aarav Sharma"
              value={values.ownerName}
              onChange={(event) => updateValue("ownerName", event)}
              className={fieldClass}
              aria-invalid={Boolean(fieldErrors.ownerName)}
            />
            <FieldError message={fieldErrors.ownerName} />
          </div>
          <div>
            <label htmlFor="dateLost" className={labelClass}>
              Date lost <span className="text-alert">*</span>
            </label>
            <input
              id="dateLost"
              name="dateLost"
              type="date"
              required
              value={values.dateLost}
              onChange={(event) => updateValue("dateLost", event)}
              max={today}
              className={fieldClass}
              aria-invalid={Boolean(fieldErrors.dateLost)}
            />
            <FieldError message={fieldErrors.dateLost} />
          </div>
        </div>

        <div>
          <label htmlFor="ownerPhone" className={labelClass}>
            Phone number <span className="text-alert">*</span>
          </label>
          <input
            id="ownerPhone"
            name="ownerPhone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            minLength={7}
            maxLength={20}
            placeholder="e.g. +91 98765 43210"
            value={values.ownerPhone}
            onChange={(event) => updateValue("ownerPhone", event)}
            className={fieldClass}
            aria-invalid={Boolean(fieldErrors.ownerPhone)}
          />
          <p className="mt-1 text-[11px] leading-relaxed text-ink-soft">
            Shown publicly on this report so someone who finds the item can call you directly.
          </p>
          <FieldError message={fieldErrors.ownerPhone} />
        </div>
      </fieldset>

      <fieldset className="space-y-3 border-t border-line pt-5">
        <legend className="flex items-center gap-2 pb-1 text-[15px] font-semibold tracking-tight text-forest">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest font-mono text-[10px] text-paper">
            3
          </span>
          Photo
        </legend>
        <p className="text-[12px] leading-relaxed text-ink-soft">
          One optional photo. JPG, PNG or WebP, up to 5 MB; large photos are resized automatically
          for upload. A clear photo makes it easier to spot the item.
        </p>

        <input
          ref={inputRef}
          id="photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={preparing}
          className="sr-only"
          onChange={(event) => void replacePhoto(event.target.files?.[0])}
        />

        {photo ? (
          <div>
            <div className="cp-pop relative max-w-xs overflow-hidden rounded-[14px] border border-line">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt="" className="h-44 w-full object-cover" />
              <button
                type="button"
                onClick={removePhoto}
                className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-forest text-paper transition-colors duration-150 hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-paper"
                aria-label="Remove photo"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <label
              htmlFor="photo"
              className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 text-[12px] font-medium text-forest underline decoration-line underline-offset-4 hover:decoration-forest"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden />
              Change photo
            </label>
          </div>
        ) : (
          <label
            htmlFor="photo"
            className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-moss/60 bg-ivory px-4 py-5 text-center transition-colors duration-150 hover:border-forest hover:bg-sage/30"
          >
            <ImagePlus className="h-5 w-5 text-moss" aria-hidden />
            <span className="text-[13px] font-medium text-forest">Add a photo</span>
            <span className="text-[11px] text-ink-soft">Optional</span>
          </label>
        )}
        <FieldError message={photoError ?? fieldErrors.photo} />
      </fieldset>

      <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-[11px] leading-relaxed text-ink-soft">
          Your item appears in the lost &amp; found list. The owner&apos;s name and phone number
          are shown so someone who finds it can contact you directly.
        </p>
        <Button type="submit" size="lg" disabled={pending || preparing} className="w-full sm:w-auto">
          {pending || preparing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              {preparing ? "Preparing photo…" : "Posting…"}
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" aria-hidden />
              Post lost item
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
