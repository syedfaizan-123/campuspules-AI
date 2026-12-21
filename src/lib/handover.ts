import "server-only";

import type { HandoverDetail } from "@/lib/lost-found";

export type HandoverViewer = {
  id: string;
  role: string;
};

export type HandoverRecoveryRecord = {
  recoveredAt: Date;
  departmentName: string | null;
  note: string | null;
  returnedToUserId: string;
  returnedToUser: { name: string };
  confirmedBy: { name: string };
};

export function canViewHandover(
  viewer: HandoverViewer,
  recovery: { returnedToUserId: string } | null | undefined,
) {
  if (viewer.role === "ADMIN") return true;
  return Boolean(recovery && recovery.returnedToUserId === viewer.id);
}

export function handoverDetailFor(
  viewer: HandoverViewer,
  recovery: HandoverRecoveryRecord | null | undefined,
): HandoverDetail | null {
  if (!recovery || !canViewHandover(viewer, recovery)) return null;
  return {
    ownerName: recovery.returnedToUser.name,
    departmentName: recovery.departmentName,
    handoverAt: recovery.recoveredAt,
    adminName: recovery.confirmedBy.name,
    remarks: recovery.note,
  };
}
