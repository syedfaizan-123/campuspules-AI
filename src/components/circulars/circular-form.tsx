"use client";

import { useActionState, useEffect, useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, ImagePlus, Loader2, Save, Send, X } from "lucide-react";
import type { CircularStatus } from "@prisma/client";

import { saveCircularAction, type CircularActionState } from "@/app/actions/circulars";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { preparePhotoForUpload } from "@/lib/client-images";
import {
  CIRCULAR_ALLOWED_IMAGE_TYPES,
  MAX_CIRCULAR_ATTACHMENTS,
  MAX_CIRCULAR_MESSAGE_LENGTH,
  MAX_CIRCULAR_TITLE_LENGTH,
  type CircularAttachmentView,
} from "@/lib/circulars";

const fieldClass =
  "h-11 w-full rounded-[14px] border border-line bg-paper px-3 text-sm text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30";
const labelClass =
  "mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-moss";

const allowedTypes = new Set<string>(CIRCULAR_ALLOWED_IMAGE_TYPES);

export type CircularFormInitial = {
  id: string;
  title: string | null;
  message: string | null;
  status: CircularStatus;
  attachments: CircularAttachmentView[];
};

type NewImage = {
  id: string;
  file: File;
  url: string;
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-[11px] font-medium text-alert">{message}</p>;
}

function newImageId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function CircularForm({ initial }: { initial?: CircularFormInitial }) {
  const published = initial?.status === "PUBLISHED";
  const [state, action, pending] = useActionState<CircularActionState, FormData>(
    saveCircularAction,
    {},
  );
  const [title, setTitle] = useState(initial?.title ?? "");
  const [message, setMessage] = useState(initial?.message ?? "");
  const [existing, setExisting] = useState<CircularAttachmentView[]>(initial?.attachments ?? []);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<NewImage[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const newImagesRef = useRef(newImages);
  newImagesRef.current = newImages;
  const fieldErrors = state.fieldErrors ?? {};

  function syncInput(next: NewImage[]) {
    if (!inputRef.current) return;
    const transfer = new DataTransfer();
    next.forEach((image) => transfer.items.add(image.file));
    inputRef.current.files = transfer.files;
  }

  useEffect(() => {
    return () => {
      newImagesRef.current.forEach((image) => URL.revokeObjectURL(image.url));
    };
  }, []);

  // The form action resets native file inputs; restore the files still shown in
  // the previews so a retry submits exactly what the admin sees.
  useEffect(() => {
    syncInput(newImagesRef.current);
  }, [state]);

  async function addImages(fileList: FileList | null) {
    const selected = Array.from(fileList ?? []);
    if (selected.length === 0) return;

    setPreparing(true);
    setImageError(null);

    const slots = MAX_CIRCULAR_ATTACHMENTS - existing.length - newImagesRef.current.length;
    if (slots <= 0) {
      setImageError(`A circular can include at most ${MAX_CIRCULAR_ATTACHMENTS} images. Remove one to add another.`);
      syncInput(newImagesRef.current);
      setPreparing(false);
      return;
    }

    const toProcess = selected.slice(0, slots);
    const overflow = selected.length > slots;
    let invalidType = false;
    const added: NewImage[] = [];

    for (const file of toProcess) {
      if (!allowedTypes.has(file.type)) {
        invalidType = true;
        continue;
      }
      try {
        const prepared = await preparePhotoForUpload(file);
        added.push({
          id: newImageId(),
          file: prepared,
          url: URL.createObjectURL(prepared),
        });
      } catch {
        setImageError("One of the selected images could not be prepared.");
      }
    }

    const next = [...newImagesRef.current, ...added];
    setNewImages(next);
    newImagesRef.current = next;
    syncInput(next);
    if (invalidType) setImageError("Only JPG, PNG and WEBP images are supported.");
    else if (overflow) {
      setImageError(`Up to ${MAX_CIRCULAR_ATTACHMENTS} images can be attached to one circular.`);
    }
    setPreparing(false);
  }

  function removeNewImage(id: string) {
    const target = newImagesRef.current.find((image) => image.id === id);
    if (target) URL.revokeObjectURL(target.url);
    const next = newImagesRef.current.filter((image) => image.id !== id);
    setNewImages(next);
    newImagesRef.current = next;
    syncInput(next);
    setImageError(null);
  }

  function removeExistingImage(id: string) {
    setExisting((current) => current.filter((attachment) => attachment.id !== id));
    setRemovedIds((current) => (current.includes(id) ? current : [...current, id]));
    setImageError(null);
  }

  const previewAttachments = [
    ...existing.map((attachment) => ({
      key: `existing-${attachment.id}`,
      src: attachment.fileUrl,
      name: attachment.fileName,
      existing: true,
      id: attachment.id,
    })),
    ...newImages.map((image) => ({
      key: `new-${image.id}`,
      src: image.url,
      name: image.file.name,
      existing: false,
      id: image.id,
    })),
  ];
  const totalImages = previewAttachments.length;
  const previewTitle = title.trim() || "College circular";
  const previewMessage = message.trim();

  return (
    <form action={action} className="space-y-6">
      {initial?.id ? <input type="hidden" name="circularId" value={initial.id} /> : null}
      {removedIds.map((id) => (
        <input key={id} type="hidden" name="removeAttachmentIds" value={id} />
      ))}

      {state.error ? (
        <div
          role="alert"
          className="cp-rise flex items-start gap-2 rounded-[14px] border border-alert/40 bg-alert/10 px-3 py-2.5 text-[13px] text-alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <fieldset className="space-y-4">
            <legend className="flex items-center gap-2 pb-1 text-[15px] font-semibold tracking-tight text-forest">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest font-mono text-[10px] text-paper">
                1
              </span>
              Circular details
            </legend>

            <div>
              <label htmlFor="circular-title" className={labelClass}>
                Circular title{" "}
                <span className="font-normal normal-case tracking-normal text-moss">(optional)</span>
              </label>
              <input
                id="circular-title"
                name="title"
                maxLength={MAX_CIRCULAR_TITLE_LENGTH}
                placeholder="e.g. Mid-semester examination timetable"
                value={title}
                onChange={(event: ChangeEvent<HTMLInputElement>) => setTitle(event.target.value)}
                className={fieldClass}
                aria-invalid={Boolean(fieldErrors.title)}
              />
              <FieldError message={fieldErrors.title} />
            </div>

            <div>
              <label htmlFor="circular-message" className={labelClass}>
                Circular message{" "}
                <span className="font-normal normal-case tracking-normal text-moss">
                  (optional with an image)
                </span>
              </label>
              <textarea
                id="circular-message"
                name="message"
                rows={8}
                maxLength={MAX_CIRCULAR_MESSAGE_LENGTH}
                placeholder="Write the announcement text exactly as students should read it..."
                value={message}
                onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setMessage(event.target.value)}
                className="w-full rounded-[14px] border border-line bg-paper px-3 py-2.5 text-sm leading-relaxed text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
                aria-invalid={Boolean(fieldErrors.message)}
              />
              <div className="flex items-center justify-between gap-3">
                <FieldError message={fieldErrors.message} />
                <p className="ml-auto mt-1 font-mono text-[10px] text-moss">
                  {message.length}/{MAX_CIRCULAR_MESSAGE_LENGTH}
                </p>
              </div>
            </div>
          </fieldset>

          <fieldset className="space-y-3 border-t border-line pt-5">
            <legend className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-forest">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest font-mono text-[10px] text-paper">
                2
              </span>
              Images / posters
            </legend>
            <p className="text-[12px] leading-relaxed text-ink-soft">
              Attach up to {MAX_CIRCULAR_ATTACHMENTS} images. JPG, PNG or WEBP, 5 MB each. Images are
              previewed below and can be removed before saving or publishing.
            </p>

            <input
              ref={inputRef}
              id="circular-images"
              name="images"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              multiple
              disabled={preparing || pending}
              className="sr-only"
              onChange={(event) => void addImages(event.target.files)}
            />

            {previewAttachments.length === 0 ? (
              <label
                htmlFor="circular-images"
                className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-moss/60 bg-ivory px-4 py-5 text-center transition-colors duration-150 hover:border-forest hover:bg-sage/30"
              >
                <ImagePlus className="h-5 w-5 text-moss" aria-hidden />
                <span className="text-[13px] font-medium text-forest">Add images</span>
                <span className="text-[11px] text-ink-soft">Optional when a text message is provided</span>
              </label>
            ) : (
              <div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {previewAttachments.map((attachment) => (
                    <div
                      key={attachment.key}
                      className="cp-pop relative overflow-hidden rounded-[12px] border border-line bg-ivory"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={attachment.src}
                        alt={attachment.name}
                        className="h-24 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          attachment.existing
                            ? removeExistingImage(attachment.id)
                            : removeNewImage(attachment.id)
                        }
                        disabled={pending}
                        className="absolute right-1 top-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-forest text-paper transition-colors duration-150 hover:bg-forest/90 disabled:opacity-50"
                        aria-label={`Remove ${attachment.name}`}
                      >
                        <X className="h-4 w-4" aria-hidden />
                      </button>
                    </div>
                  ))}
                </div>
                {totalImages < MAX_CIRCULAR_ATTACHMENTS ? (
                  <label
                    htmlFor="circular-images"
                    className="mt-2 inline-flex min-h-10 cursor-pointer items-center gap-2 text-[12px] font-medium text-forest underline decoration-line underline-offset-4 hover:decoration-forest"
                  >
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden />
                    Add more images ({totalImages}/{MAX_CIRCULAR_ATTACHMENTS})
                  </label>
                ) : null}
              </div>
            )}
            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
              {totalImages} of {MAX_CIRCULAR_ATTACHMENTS} images attached
            </p>
            <FieldError message={imageError ?? fieldErrors.images} />
          </fieldset>

          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
            {!published ? (
              <Button type="submit" name="intent" value="draft" variant="secondary" disabled={pending || preparing}>
                {pending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <Save className="h-4 w-4" aria-hidden />
                )}
                Save as draft
              </Button>
            ) : null}
            <Button type="submit" name="intent" value="publish" variant="primary" disabled={pending || preparing}>
              {pending || preparing ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <Send className="h-4 w-4" aria-hidden />
              )}
              {published ? "Save changes" : "Publish circular"}
            </Button>
            <p className="text-[11px] leading-relaxed text-ink-soft">
              {published
                ? "Published changes appear immediately for students."
                : "Publishing notifies every active student."}
            </p>
          </div>
        </div>

        <aside className="min-w-0 xl:sticky xl:top-24" aria-label="Circular preview">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">
              Live preview
            </p>
            <Badge tone={published ? "success" : "neutral"}>
              {published ? "Published" : "Draft preview"}
            </Badge>
          </div>
          <article className="overflow-hidden rounded-[18px] border border-line bg-paper shadow-[var(--cp-shadow)]">
            {previewAttachments.length > 0 ? (
              <div
                className={`grid gap-px bg-line ${
                  previewAttachments.length === 1 ? "grid-cols-1" : "grid-cols-2"
                }`}
              >
                {previewAttachments.map((attachment) => (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    key={attachment.key}
                    src={attachment.src}
                    alt={attachment.name}
                    className={`w-full bg-ivory object-cover ${
                      previewAttachments.length === 1 ? "aspect-[16/10]" : "aspect-[4/3]"
                    }`}
                  />
                ))}
              </div>
            ) : (
              <div className="flex h-28 items-center justify-center border-b border-dashed border-line bg-ivory text-[11px] text-moss">
                Image preview
              </div>
            )}
            <div className="space-y-3 p-4">
              <Badge tone="info">New</Badge>
              <h3 className="text-balance text-[17px] font-semibold leading-tight tracking-[-0.025em] text-forest">
                {previewTitle}
              </h3>
              {previewMessage ? (
                <p className="whitespace-pre-line text-[12px] leading-relaxed text-ink-soft">
                  {previewMessage}
                </p>
              ) : (
                <p className="text-[12px] italic leading-relaxed text-moss">
                  Your message will appear here. Image-only circulars show the attached image.
                </p>
              )}
              <p className="border-t border-line pt-3 font-mono text-[10px] uppercase tracking-[0.08em] text-moss">
                {published ? "Published" : "Published date appears when you publish"}
              </p>
            </div>
          </article>
          <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">
            Preview shows the complete circular students will see. Drafts stay hidden until you
            publish.
          </p>
        </aside>
      </div>
    </form>
  );
}
