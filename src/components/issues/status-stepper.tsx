import { Check } from "lucide-react";

import { PROGRESS_STEPS, STATUS_META, statusLabel, type IssueStatus } from "@/lib/domain";
import { riseDelay } from "@/lib/motion";

function currentStep(status: IssueStatus) {
  if (status === "REJECTED") return -1;
  if (status === "ON_HOLD") return PROGRESS_STEPS.indexOf("IN_PROGRESS");
  return PROGRESS_STEPS.indexOf(status);
}

export function StatusStepper({ status }: { status: IssueStatus }) {
  const active = currentStep(status);
  if (status === "REJECTED") {
    return (
      <p className="border-l-2 border-alert bg-alert/10 px-4 py-3 text-[13px] leading-relaxed text-alert">
        This report was closed during review. The rejection reason is shown in the timeline below.
      </p>
    );
  }

  return (
    <div>
      <ol className="hidden grid-cols-6 gap-0 sm:grid">
        {PROGRESS_STEPS.map((step, index) => {
          const done = index < active;
          const current = index === active;
          const label = step === "IN_PROGRESS" && status === "ON_HOLD" ? "On hold" : STATUS_META[step].short;
          return (
            <li key={step} className="relative flex flex-col items-center text-center" aria-current={current ? "step" : undefined}>
              {index < PROGRESS_STEPS.length - 1 ? (
                <span
                  className={`absolute left-1/2 top-3.5 h-0.5 w-full ${index < active ? "bg-forest cp-fill" : "bg-line"}`}
                  style={index < active ? riseDelay(index + 1) : undefined}
                  aria-hidden
                />
              ) : null}
              <span
                className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-semibold ${
                  done
                    ? "border-forest bg-forest text-paper"
                    : current
                      ? "border-pulse bg-pulse/20 text-ink-soft ring-2 ring-pulse/30"
                      : "border-line bg-paper text-moss"
                }${current ? " cp-pop" : ""}`}
              >
                {done ? <Check className="h-3.5 w-3.5" aria-hidden /> : index + 1}
              </span>
              <span
                className={`mt-2 text-[11px] font-medium leading-tight ${
                  current ? "text-forest" : "text-ink-soft"
                }`}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>

      <ol className="space-y-0 sm:hidden">
        {PROGRESS_STEPS.map((step, index) => {
          const done = index < active;
          const current = index === active;
          const label = step === "IN_PROGRESS" && status === "ON_HOLD" ? "On hold" : statusLabel(step);
          return (
            <li key={step} className="flex gap-3" aria-current={current ? "step" : undefined}>
              <span className="flex flex-col items-center">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[9px] font-semibold ${
                    done
                      ? "border-forest bg-forest text-paper"
                      : current
                        ? "border-pulse bg-pulse/20 text-ink-soft"
                        : "border-line bg-paper text-moss"
                  }`}
                >
                  {done ? <Check className="h-3 w-3" aria-hidden /> : index + 1}
                </span>
                {index < PROGRESS_STEPS.length - 1 ? (
                  <span className={`my-0.5 h-5 w-px ${done ? "bg-forest" : "bg-line"}`} aria-hidden />
                ) : null}
              </span>
              <span
                className={`pb-2 pt-0.5 text-[12px] ${current ? "font-semibold text-forest" : "text-ink-soft"}`}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
