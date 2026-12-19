"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles, UploadCloud } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const steps = ["Photo", "Describe", "Location", "AI preview", "Review"];
const categories = [
  "Electrical",
  "Plumbing",
  "Cleanliness",
  "Furniture",
  "Wi-Fi / Network",
  "Infrastructure",
  "Other",
];
const locations = ["Central Library", "Block A", "Block C", "Canteen", "Hostel A", "Hostel B", "Admin Block"];

export function ReportFlow() {
  const [step, setStep] = useState(0);
  const [photo, setPhoto] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState("");

  const text = description.toLowerCase();
  const suggestedCategory = /water|leak|tap|drain/.test(text)
    ? "Plumbing"
    : /light|wire|electric|projector|socket/.test(text)
      ? "Electrical"
      : category || "General";
  const suggestedPriority = /flood|spark|danger|blocked exit/.test(text) ? "HIGH" : "MEDIUM";

  function next() {
    setError("");
    if (step === 0 && !photo) return setError("Attach a photo before continuing.");
    if (step === 1 && (description.trim().length < 10 || !category))
      return setError("Add at least 10 characters and choose a category.");
    if (step === 2 && !location) return setError("Choose where on campus the issue is.");
    setStep((value) => Math.min(value + 1, steps.length - 1));
  }

  function reset() {
    setStep(0);
    setPhoto("");
    setDescription("");
    setCategory("");
    setLocation("");
    setError("");
  }

  return (
    <div className="rounded-[22px] border border-line bg-paper">
      <ol className="grid grid-cols-5 gap-1 border-b border-line px-4 py-4 sm:px-6" aria-label="Report progress">
        {steps.map((label, index) => (
          <li
            key={label}
            aria-current={index === step ? "step" : undefined}
            className="min-w-0 text-center"
          >
            <span
              className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[10px] font-semibold transition-colors duration-150 ${
                index === step
                  ? "border-forest bg-forest text-paper"
                  : index < step
                    ? "border-sage bg-sage/60 text-forest"
                    : "border-line bg-ivory text-moss"
              }`}
            >
              {index < step ? <Check className="h-3.5 w-3.5" aria-hidden /> : String(index + 1).padStart(2, "0")}
            </span>
            <span className={`mt-1.5 block truncate font-mono text-[9px] uppercase tracking-[0.08em] ${index === step ? "text-forest" : "text-moss"}`}>
              {label}
            </span>
          </li>
        ))}
      </ol>

      <div className="min-h-[280px] px-4 py-6 sm:px-6">
        {step === 0 ? (
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-forest">Show us what you see</h2>
            <p className="mt-1 text-sm text-ink-soft">A clear photo helps the team understand the issue faster.</p>
            <label className="mt-5 flex cursor-pointer flex-col items-center gap-2 rounded-[22px] border border-dashed border-moss bg-ivory/60 px-5 py-10 text-center transition-colors duration-150 hover:border-forest hover:bg-sage/30">
              <UploadCloud className="h-7 w-7 text-forest" aria-hidden />
              <span className="text-sm font-medium text-forest">{photo || "Choose a photo"}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-moss">JPG or PNG · demo preview</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => setPhoto(event.target.files?.[0]?.name ?? "")}
                aria-label="Attach a photo"
              />
            </label>
          </div>
        ) : null}

        {step === 1 ? (
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-forest">Describe the issue</h2>
            <p className="mt-1 text-sm text-ink-soft">What is wrong, and how long has it been that way?</p>
            <label htmlFor="issue-description" className="mt-5 block font-mono text-[10px] uppercase tracking-[0.12em] text-moss">
              Description
            </label>
            <textarea
              id="issue-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              placeholder="e.g. Water dripping from the ceiling near the library stairwell since this morning"
              className="mt-2 w-full rounded-[14px] border border-line bg-paper p-3 text-sm text-forest outline-none placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
            />
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-moss">Category</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {categories.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setCategory(value)}
                  aria-pressed={category === value}
                  className={`cursor-pointer rounded-[12px] border px-3 py-1.5 text-xs transition-colors duration-150 ${
                    category === value
                      ? "border-forest bg-forest text-paper"
                      : "border-line bg-paper text-ink-soft hover:border-moss hover:text-forest"
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-forest">Where is it?</h2>
            <p className="mt-1 text-sm text-ink-soft">Pick the closest campus location. You can add detail in the notes.</p>
            <label htmlFor="issue-location" className="mt-5 block font-mono text-[10px] uppercase tracking-[0.12em] text-moss">
              Campus location
            </label>
            <select
              id="issue-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className="mt-2 h-11 w-full cursor-pointer rounded-[14px] border border-line bg-paper px-3 text-sm text-forest outline-none focus:border-forest focus:ring-2 focus:ring-pulse/30"
            >
              <option value="">Select a location</option>
              {locations.map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </div>
        ) : null}

        {step === 3 ? (
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-forest">
              <Sparkles className="h-4 w-4 text-pulse" aria-hidden />
              Review the suggestion
            </h2>
            <p className="mt-1 text-sm text-ink-soft">Rule-based preview from your text. Live AI classification arrives with the reporting service.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-[14px] border border-line bg-ivory p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-moss">Suggested category</p>
                <p className="mt-2 text-sm font-semibold text-forest">{suggestedCategory}</p>
              </div>
              <div className="rounded-[14px] border border-line bg-ivory p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-moss">Suggested priority</p>
                <Badge tone={suggestedPriority === "HIGH" ? "high" : "neutral"} className="mt-2">{suggestedPriority}</Badge>
              </div>
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-forest">Ready to submit</h2>
            <dl className="mt-5 divide-y divide-line border-y border-line">
              {[
                ["Photo", photo],
                ["Description", description],
                ["Your category", category],
                ["Location", location],
                ["Suggested", `${suggestedCategory} · ${suggestedPriority}`],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-wrap gap-3 py-3">
                  <dt className="w-28 shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-moss">{label}</dt>
                  <dd className="min-w-0 flex-1 text-[13px] text-forest">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-ink-soft">
              This is a design preview: nothing is submitted. Ticket creation, image storage and live AI analysis are wired up with the Phase 2 reporting service.
            </p>
          </div>
        ) : null}

        <div aria-live="polite">
          {error ? <p className="mt-5 rounded-[14px] border border-alert/40 bg-alert/10 px-3 py-2 text-xs text-alert">{error}</p> : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-4 sm:px-6">
        {step > 0 && step < 4 ? (
          <Button variant="ghost" size="sm" onClick={() => { setError(""); setStep((value) => value - 1); }}>
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Button>
        ) : (
          <span />
        )}
        {step < 4 ? (
          <Button size="sm" onClick={next}>
            Continue <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Button size="sm" onClick={reset}>Start again</Button>
        )}
      </div>
    </div>
  );
}
