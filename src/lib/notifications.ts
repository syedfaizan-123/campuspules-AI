import "server-only";

import type { NotificationType, Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

export async function notify(
  tx: Prisma.TransactionClient,
  userIds: string[],
  data: { type: NotificationType; title: string; body: string; link?: string },
) {
  const unique = [...new Set(userIds.filter(Boolean))];
  if (unique.length === 0) return;
  await tx.notification.createMany({
    data: unique.map((userId) => ({
      userId,
      type: data.type,
      title: data.title,
      body: data.body,
      link: data.link,
    })),
  });
}

export function getUnreadCount(userId: string) {
  return prisma.notification.count({ where: { userId, readAt: null } });
}

export function getNotifications(userId: string, take = 60) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: [{ readAt: "asc" }, { createdAt: "desc" }],
    take,
  });
}
