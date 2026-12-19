export type Role = "STUDENT" | "ADMIN" | "MAINTENANCE";

export type IssueStatus =
  | "REPORTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "ASSIGNED"
  | "IN_PROGRESS"
  | "ON_HOLD"
  | "RESOLVED"
  | "REJECTED";

export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type IssueCategory =
  | "ELECTRICAL"
  | "PLUMBING"
  | "CLEANLINESS"
  | "FURNITURE"
  | "INFRASTRUCTURE"
  | "WIFI"
  | "OTHER";

export const ISSUE_STATUSES: IssueStatus[] = [
  "REPORTED",
  "UNDER_REVIEW",
  "APPROVED",
  "ASSIGNED",
  "IN_PROGRESS",
  "ON_HOLD",
  "RESOLVED",
  "REJECTED",
];

export const PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

export const ISSUE_CATEGORIES: IssueCategory[] = [
  "ELECTRICAL",
  "PLUMBING",
  "CLEANLINESS",
  "FURNITURE",
  "INFRASTRUCTURE",
  "WIFI",
  "OTHER",
];

export const STATUS_META: Record<
  IssueStatus,
  { label: string; short: string; description: string; step: number | null }
> = {
  REPORTED: {
    label: "Reported",
    short: "Reported",
    description: "Your report is in the queue and has not been reviewed yet.",
    step: 0,
  },
  UNDER_REVIEW: {
    label: "Under review",
    short: "Review",
    description: "Campus operations is checking the details and photos.",
    step: 1,
  },
  APPROVED: {
    label: "Approved",
    short: "Approved",
    description: "The report is valid and is waiting for a maintenance assignment.",
    step: 2,
  },
  ASSIGNED: {
    label: "Assigned",
    short: "Assigned",
    description: "A maintenance team owns this issue and will start work.",
    step: 3,
  },
  IN_PROGRESS: {
    label: "In progress",
    short: "In progress",
    description: "Work is underway at the location.",
    step: 4,
  },
  ON_HOLD: {
    label: "On hold",
    short: "On hold",
    description: "Work is paused. The latest update explains why.",
    step: 4,
  },
  RESOLVED: {
    label: "Resolved",
    short: "Resolved",
    description: "The fix is complete. Resolution details are below.",
    step: 5,
  },
  REJECTED: {
    label: "Rejected",
    short: "Rejected",
    description: "This report was closed without maintenance work.",
    step: null,
  },
};

export const PRIORITY_META: Record<Priority, { label: string; description: string }> = {
  LOW: { label: "Low", description: "Cosmetic or non-urgent." },
  MEDIUM: { label: "Medium", description: "Should be fixed soon." },
  HIGH: { label: "High", description: "Disruptive or unsafe if left." },
  CRITICAL: { label: "Critical", description: "Immediate safety or access risk." },
};

export const CATEGORY_META: Record<IssueCategory, { label: string; department: string }> = {
  ELECTRICAL: { label: "Electrical", department: "Electrical" },
  PLUMBING: { label: "Plumbing & water", department: "Plumbing & Water" },
  CLEANLINESS: { label: "Cleanliness", department: "Housekeeping" },
  FURNITURE: { label: "Furniture", department: "General Maintenance" },
  INFRASTRUCTURE: { label: "Infrastructure", department: "Facilities & Infrastructure" },
  WIFI: { label: "Wi-Fi & network", department: "IT & Network" },
  OTHER: { label: "Other", department: "General Maintenance" },
};

// The stepper only shows the normal path; ON_HOLD and REJECTED get their own state.
export const PROGRESS_STEPS: IssueStatus[] = [
  "REPORTED",
  "UNDER_REVIEW",
  "APPROVED",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
];

export function statusLabel(status: IssueStatus | string) {
  return STATUS_META[status as IssueStatus]?.label ?? String(status).replaceAll("_", " ");
}

export function categoryLabel(category: IssueCategory | string) {
  return CATEGORY_META[category as IssueCategory]?.label ?? String(category).replaceAll("_", " ");
}

export function priorityLabel(priority: Priority | string) {
  return PRIORITY_META[priority as Priority]?.label ?? String(priority);
}

export function isTerminal(status: IssueStatus) {
  return status === "RESOLVED" || status === "REJECTED";
}

// Server actions re-check these maps; the UI only mirrors them.
export const ADMIN_TRANSITIONS: Partial<Record<IssueStatus, IssueStatus[]>> = {
  REPORTED: ["UNDER_REVIEW", "APPROVED", "REJECTED"],
  UNDER_REVIEW: ["APPROVED", "REJECTED"],
  APPROVED: ["REJECTED"],
  ASSIGNED: ["APPROVED"],
  ON_HOLD: ["ASSIGNED"],
};

export const STAFF_TRANSITIONS: Partial<Record<IssueStatus, IssueStatus[]>> = {
  ASSIGNED: ["IN_PROGRESS"],
  IN_PROGRESS: ["ON_HOLD", "RESOLVED"],
  ON_HOLD: ["IN_PROGRESS", "RESOLVED"],
};

// External assignees have no login, so administrators record their progress.
export const EXTERNAL_ADMIN_TRANSITIONS: Partial<Record<IssueStatus, IssueStatus[]>> = {
  ASSIGNED: ["IN_PROGRESS", "ON_HOLD"],
  IN_PROGRESS: ["ON_HOLD", "RESOLVED"],
  ON_HOLD: ["IN_PROGRESS", "RESOLVED"],
};
