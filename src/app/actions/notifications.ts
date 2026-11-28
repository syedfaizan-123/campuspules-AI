"use server";

import { revalidatePath } from "next/cache";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

function refresh() {
  revalidatePath("/notifications");
  revalidatePath("/", "layout");
}

export async function markNotificationReadAction(formData: FormData) {
  const user = await getSession();
  if (!user) return;
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  // updateMany scopes the write to the signed-in user; another user's id is a no-op.
  await prisma.notification.updateMany({
    where: { id, userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });
  refresh();
}

export async function markAllNotificationsReadAction() {
  const user = await getSession();
  if (!user) return;
  await prisma.notification.updateMany({
    where: { userId: user.id, readAt: null },
    data: { readAt: new Date() },
  });
  refresh();
}
