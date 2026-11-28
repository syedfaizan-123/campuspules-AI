import type { HTMLAttributes } from "react";

export type Tone = "neutral" | "info" | "success" | "warning" | "high" | "critical";

const tones: Record<Tone, string> = {
  neutral: "border-line bg-ivory text-ink-soft",
  info: "border-sage bg-sage/50 text-forest",
  success: "border-forest bg-forest text-paper",
  warning: "border-sun bg-sun/25 text-[#6b5210]",
  high: "border-pulse/60 bg-pulse/20 text-[#7a4a19]",
  critical: "border-alert/40 bg-alert/10 text-[#963a33]",
};

export function Badge({
  tone = "neutral",
  className = "",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={`inline-flex items-center rounded-[3px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] whitespace-nowrap ${tones[tone]} ${className}`}
      {...props}
    />
  );
}

export function priorityTone(priority: string): Tone {
  if (priority === "CRITICAL") return "critical";
  if (priority === "HIGH") return "high";
  if (priority === "MEDIUM") return "warning";
  return "neutral";
}

export function statusTone(status: string): Tone {
  if (status === "RESOLVED" || status === "RETURNED" || status === "VERIFIED") return "success";
  if (status === "UNDER_REVIEW" || status === "ON_HOLD" || status === "POTENTIAL_MATCH") {
    return "warning";
  }
  if (status === "APPROVED" || status === "ASSIGNED" || status === "IN_PROGRESS") return "info";
  if (status === "REJECTED") return "critical";
  return "neutral";
}
