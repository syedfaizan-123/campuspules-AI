import type { HTMLAttributes } from "react";

export type Tone = "neutral" | "info" | "success" | "warning" | "high" | "critical";

const tones: Record<Tone, string> = {
  neutral: "border-line bg-ivory text-ink-soft",
  info: "border-transparent bg-sage text-forest",
  success: "border-transparent bg-forest text-paper",
  warning: "border-line bg-sun text-ink-soft",
  high: "border-transparent bg-[#d2d2cd] text-[#121212]",
  critical: "border-alert/30 bg-alert/10 text-alert",
};

export function Badge({
  tone = "neutral",
  className = "",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none whitespace-nowrap ${tones[tone]} ${className}`}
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
