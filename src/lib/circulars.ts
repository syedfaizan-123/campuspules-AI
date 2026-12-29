import type { CircularStatus } from "@prisma/client";

export const MAX_CIRCULAR_ATTACHMENTS = 4;
export const MAX_CIRCULAR_TITLE_LENGTH = 120;
export const MAX_CIRCULAR_MESSAGE_LENGTH = 5000;
export const CIRCULAR_NEW_WINDOW_DAYS = 7;

export const CIRCULAR_ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type CircularReadFilter = "all" | "new" | "unread" | "read";

export type CircularAttachmentView = {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
};

export function circularDisplayTitle(title?: string | null) {
  const value = title?.trim();
  return value ? value : "College circular";
}

export function circularMessagePreview(message: string | null | undefined, max = 220) {
  const value = message?.trim() ?? "";
  if (value.length <= max) return value;
  return `${value.slice(0, Math.max(0, max - 3)).trimEnd()}...`;
}

export function circularStatusLabel(status: CircularStatus | string) {
  return status === "PUBLISHED" ? "Published" : "Draft";
}

export function circularFilter(value: string | string[] | undefined): CircularReadFilter {
  const first = Array.isArray(value) ? value[0] : value;
  if (first === "new" || first === "unread" || first === "read") return first;
  return "all";
}

export function isRecentCircular(publishedAt: Date | string | null | undefined) {
  if (!publishedAt) return false;
  const time = new Date(publishedAt).getTime();
  if (Number.isNaN(time)) return false;
  return Date.now() - time <= CIRCULAR_NEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}
