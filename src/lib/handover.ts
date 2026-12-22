import "server-only";

import type { ReturnMethod } from "@prisma/client";

import type { ReturnDetail } from "@/lib/lost-found";

export type ReturnViewer = {
  id: string;
  role: string;
};

export type ReturnRecoveryRecord = {
  returnMethod: ReturnMethod;
  recoveredAt: Date;
  departmentName: string | null;
  note: string | null;
  returnedToUserId: string;
  returnedToUser: { name: string };
  confirmedBy: { name: string };
};

export function canViewReturn(
  viewer: ReturnViewer,
  recovery: { returnedToUserId: string } | null | undefined,
) {
  if (viewer.role === "ADMIN") return true;
  return Boolean(recovery && recovery.returnedToUserId === viewer.id);
}

export function returnDetailFor(
  viewer: ReturnViewer,
  recovery: ReturnRecoveryRecord | null | undefined,
): ReturnDetail | null {
  if (!recovery || !canViewReturn(viewer, recovery)) return null;

  if (recovery.returnMethod === "OWNER_CONFIRMATION") {
    return {
      method: "OWNER_CONFIRMATION",
      ownerName: recovery.returnedToUser.name,
      confirmedAt: recovery.recoveredAt,
    };
  }

  return {
    method: "ADMIN_HANDOVER",
    ownerName: recovery.returnedToUser.name,
    departmentName: recovery.departmentName,
    handoverAt: recovery.recoveredAt,
    adminName: recovery.confirmedBy.name,
    remarks: recovery.note,
  };
}
