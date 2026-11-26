"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CreditCard,
  Droplet,
  Headphones,
  ImagePlus,
  KeyRound,
  Package,
  ShieldCheck,
  X,
} from "lucide-react";

import { SectionHeading } from "@/components/dashboard/section-heading";
import { Badge } from "@/components/ui/badge";
import { demoFoundItems } from "@/lib/demo-data";

const itemIcons: Record<string, typeof Package> = {
  Electronics: Headphones,
  "ID card": CreditCard,
  Keys: KeyRound,
  "Personal item": Droplet,
};

export function LostFoundImageBoard() {
  const [selectedId, setSelectedId] = useState(demoFoundItems[0].id);
  const [foundPhotos, setFoundPhotos] = useState<Record<string, string>>({});
  const [lostPhoto, setLostPhoto] = useState<{ name: string; url: string } | null>(null);
  const [lostLabel, setLostLabel] = useState("");
  const urls = useRef(new Set<string>());

  useEffect(() => {
    const tracked = urls.current;
    return () => {
      tracked.forEach((url) => URL.revokeObjectURL(url));
      tracked.clear();
    };
  }, []);

  const selected = demoFoundItems.find((item) => item.id === selectedId) ?? demoFoundItems[0];
  const SelectedIcon = itemIcons[selected.category] ?? Package;

  function makeUrl(file: File) {
    const url = URL.createObjectURL(file);
    urls.current.add(url);
    return url;
  }

  function releaseUrl(url?: string) {
    if (!url) return;
    URL.revokeObjectURL(url);
    urls.current.delete(url);
  }

  function addFoundPhoto(file?: File) {
    if (!file) return;
    releaseUrl(foundPhotos[selected.id]);
    setFoundPhotos((current) => ({ ...current, [selected.id]: makeUrl(file) }));
  }

  function addLostPhoto(file?: File) {
    if (!file) return;
    releaseUrl(lostPhoto?.url);
    setLostPhoto({ name: file.name, url: makeUrl(file) });
  }

  return (
    <section aria-labelledby="image-board">
      <SectionHeading
        id="image-board"
        eyebrow="Visual evidence"
        title="Image board"
        description="Preview a found item photo slot or attach a local image for something you have lost."
        aside={<Badge tone="neutral">Local preview only</Badge>}
      />

      <div className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="border-y border-line">
          <div className="grid gap-px bg-line sm:grid-cols-2">
            {demoFoundItems.map((item) => {
              const Icon = itemIcons[item.category] ?? Package;
              const photo = foundPhotos[item.id];
              const active = item.id === selected.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-pressed={active}
                  aria-label={`Select ${item.name} photo slot`}
                  className={`cursor-pointer bg-paper p-3 text-left transition-colors duration-150 hover:bg-sage/30 ${
                    active ? "ring-1 ring-inset ring-pulse" : ""
                  }`}
                >
                  <div className="campus-grid relative aspect-[4/3] overflow-hidden rounded-[4px] border border-line bg-sage/30">
                    {photo ? (
                      <div
                        role="img"
                        aria-label={`Local photo preview for ${item.name}`}
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${photo})` }}
                      />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-moss">
                        <Icon className="h-9 w-9" strokeWidth={1.3} aria-hidden />
                        <span className="font-mono text-[9px] uppercase tracking-[0.1em]">Photo pending</span>
                      </div>
                    )}
                    <span className="absolute left-2 top-2 rounded-[3px] border border-line bg-paper/95 px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-forest">
                      {item.id}
                    </span>
                  </div>
                  <p className="mt-3 text-[15px] font-semibold tracking-tight text-forest">{item.name}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-moss">
                    {item.location} · {item.color}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-line bg-paper/60 px-3 py-3">
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[4px] border border-line bg-paper px-3 text-[13px] font-medium text-forest transition-colors duration-150 hover:bg-sage/40">
              <ImagePlus className="h-4 w-4" aria-hidden />
              Add photo for {selected.name}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                aria-label={`Add a local photo preview for ${selected.name}`}
                onChange={(event) => {
                  addFoundPhoto(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
            </label>
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-moss">
              {foundPhotos[selected.id] ? "Previewing locally" : "No photo attached"}
            </span>
            {foundPhotos[selected.id] ? (
              <button
                type="button"
                onClick={() => {
                  releaseUrl(foundPhotos[selected.id]);
                  setFoundPhotos((current) => {
                    const next = { ...current };
                    delete next[selected.id];
                    return next;
                  });
                }}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1 px-2 text-[12px] text-ink-soft transition-colors duration-150 hover:text-forest"
              >
                <X className="h-3.5 w-3.5" aria-hidden /> Remove
              </button>
            ) : null}
            <span className="ml-auto hidden font-mono text-[9px] uppercase tracking-[0.08em] text-moss sm:inline">
              <SelectedIcon className="mr-1 inline h-3 w-3" aria-hidden />
              {selected.category}
            </span>
          </div>
        </div>

        <aside className="border-y border-line bg-paper/60 p-4 sm:p-5">
          <p className="flex items-center gap-2 text-[15px] font-semibold text-forest">
            <Camera className="h-4 w-4 text-forest" aria-hidden />
            Lost item photo
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
            Attach a picture of the item you are looking for. The preview stays in this browser.
          </p>

          <label
            htmlFor="lost-item-label"
            className="mt-4 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-moss"
          >
            What did you lose?
          </label>
          <input
            id="lost-item-label"
            value={lostLabel}
            onChange={(event) => setLostLabel(event.target.value)}
            placeholder="e.g. Blue notebook"
            className="mt-2 h-11 w-full rounded-[4px] border border-line bg-paper px-3 text-[14px] text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
          />

          <label className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[4px] border border-line bg-paper px-3 text-[13px] font-medium text-forest transition-colors duration-150 hover:bg-sage/40">
            <ImagePlus className="h-4 w-4" aria-hidden />
            Choose image
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              aria-label="Attach a local photo preview for a lost item"
              onChange={(event) => {
                addLostPhoto(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </label>

          <div className="campus-grid mt-4 flex min-h-[132px] items-center justify-center overflow-hidden rounded-[4px] border border-dashed border-moss bg-ivory/70 p-3">
            {lostPhoto ? (
              <div className="w-full">
                <div
                  role="img"
                  aria-label={`Local preview of ${lostLabel || "lost item"}`}
                  className="aspect-[4/3] w-full rounded-[3px] border border-line bg-cover bg-center"
                  style={{ backgroundImage: `url(${lostPhoto.url})` }}
                />
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-[12px] text-forest">
                    {lostLabel || lostPhoto.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      releaseUrl(lostPhoto.url);
                      setLostPhoto(null);
                    }}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-1 px-1 text-[12px] text-ink-soft transition-colors duration-150 hover:text-forest"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-center text-moss">
                <ImagePlus className="h-7 w-7" strokeWidth={1.3} aria-hidden />
                <span className="font-mono text-[9px] uppercase tracking-[0.1em]">No photo attached</span>
              </div>
            )}
          </div>

          <p className="mt-4 flex items-start gap-2 border-l-2 border-pulse bg-paper/70 px-3 py-2 text-[12px] leading-relaxed text-ink-soft">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" aria-hidden />
            Nothing is uploaded or submitted. Claim and recovery workflows arrive with Phase 2.
          </p>
        </aside>
      </div>
    </section>
  );
}
