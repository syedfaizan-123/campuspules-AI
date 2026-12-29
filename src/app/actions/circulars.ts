"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  MAX_CIRCULAR_ATTACHMENTS,
  MAX_CIRCULAR_MESSAGE_LENGTH,
  MAX_CIRCULAR_TITLE_LENGTH,
  circularDisplayTitle,
} from "@/lib/circulars";
import { notify } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { prepareImages, UploadError, type PreparedImage } from "@/lib/uploads";

export type CircularActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
};

function fail(error: string): CircularActionState {
  return { error };
}

function fieldErrors(error: z.ZodError): CircularActionState {
  const flat = z.flattenError(error) as { fieldErrors: Record<string, string[] | undefined> };
  const result: Record<string, string> = {};
  for (const [key, messages] of Object.entries(flat.fieldErrors)) {
    if (messages?.[0]) result[key] = messages[0];
  }
  return { error: "Check the highlighted fields.", fieldErrors: result };
}

function text(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function filesFrom(formData: FormData, name: string) {
  return formData
    .getAll(name)
    .filter((value): value is File => value instanceof File && value.size > 0);
}

function circularNotificationBody(message?: string | null) {
  const value = message?.trim() ?? "";
  if (!value) return "A new circular has been published. Open it to view the details.";
  return value.length > 180 ? `${value.slice(0, 177).trimEnd()}...` : value;
}

function circularAuditMeta(input: {
  title?: string | null;
  status: string;
  attachments: number;
  message?: string | null;
}) {
  return {
    title: input.title?.trim() || null,
    status: input.status,
    attachments: input.attachments,
    messagePreview: input.message?.trim() ? input.message.trim().slice(0, 160) : null,
  };
}

function attachmentRows(circularId: string, images: PreparedImage[]) {
  return images.map((image) => {
    const id = randomUUID();
    const data: Uint8Array<ArrayBuffer> = new Uint8Array(image.buffer);
    return {
      id,
      circularId,
      fileName: image.originalName || `circular-image.${image.ext}`,
      fileUrl: `/api/circulars/${circularId}/attachments/${id}`,
      fileType: image.mimeType,
      fileSize: image.size,
      data,
    };
  });
}

function revalidateCircularPaths(circularId?: string) {
  revalidatePath("/admin/circulars");
  revalidatePath("/admin/circulars/history");
  revalidatePath("/circulars");
  revalidatePath("/student");
  revalidatePath("/notifications");
  if (circularId) {
    revalidatePath(`/admin/circulars/${circularId}`);
    revalidatePath(`/admin/circulars/${circularId}/edit`);
    revalidatePath(`/circulars/${circularId}`);
  }
  revalidatePath("/", "layout");
}

const circularSchema = z.object({
  title: z
    .string()
    .trim()
    .max(MAX_CIRCULAR_TITLE_LENGTH, `Keep the title under ${MAX_CIRCULAR_TITLE_LENGTH} characters.`),
  message: z
    .string()
    .trim()
    .max(MAX_CIRCULAR_MESSAGE_LENGTH, `Keep the message under ${MAX_CIRCULAR_MESSAGE_LENGTH} characters.`),
});

/**
 * Creates or edits a circular. `intent` comes from the submit button:
 * "draft" keeps it hidden from students, "publish" makes it visible and
 * notifies every active student the first time it becomes published.
 */
export async function saveCircularAction(
  _state: CircularActionState,
  formData: FormData,
): Promise<CircularActionState> {
  const user = await getSession();
  if (!user) return fail("Your session expired. Sign in again.");
  if (user.role !== "ADMIN") return fail("Only administrators can manage circulars.");

  const circularId = text(formData, "circularId");
  const intent = text(formData, "intent") === "publish" ? "publish" : "draft";

  const parsed = circularSchema.safeParse({
    title: text(formData, "title"),
    message: text(formData, "message"),
  });
  if (!parsed.success) return fieldErrors(parsed.error);
  const { title, message } = parsed.data;

  const existing = circularId
    ? await prisma.circular.findUnique({
        where: { id: circularId },
        select: {
          id: true,
          status: true,
          publishedAt: true,
          attachments: { select: { id: true } },
        },
      })
    : null;
  if (circularId && !existing) return fail("That circular no longer exists.");
  if (existing?.status === "PUBLISHED" && intent === "draft") {
    return fail("A published circular cannot be moved back to draft.");
  }

  const removeIds = new Set(
    formData
      .getAll("removeAttachmentIds")
      .filter((value): value is string => typeof value === "string" && value.length > 0),
  );
  const keptAttachmentIds = existing
    ? existing.attachments.filter((attachment) => !removeIds.has(attachment.id)).map((a) => a.id)
    : [];
  const newFiles = filesFrom(formData, "images");
  const availableSlots = MAX_CIRCULAR_ATTACHMENTS - keptAttachmentIds.length;
  if (newFiles.length > availableSlots) {
    const messageError = `A circular can include at most ${MAX_CIRCULAR_ATTACHMENTS} images.`;
    return { error: messageError, fieldErrors: { images: messageError } };
  }

  let prepared: PreparedImage[] = [];
  try {
    prepared = await prepareImages(newFiles, Math.max(0, availableSlots));
  } catch (error) {
    const messageError =
      error instanceof UploadError ? error.message : "The images could not be read.";
    return { error: messageError, fieldErrors: { images: messageError } };
  }

  const hasImage = keptAttachmentIds.length + prepared.length > 0;
  if (intent === "publish" && !message && !hasImage) {
    const messageError = "Add a message or at least one image before publishing.";
    return { error: messageError, fieldErrors: { message: messageError } };
  }
  if (intent === "draft" && !title && !message && !hasImage) {
    return fail("Add a title, message, or image to save a draft.");
  }

  const now = new Date();
  let result: { circularId: string; isNewPublication: boolean };
  try {
    result = await prisma.$transaction(async (tx) => {
      let id: string;
      let wasPublished = false;
      let isNewPublication = false;
      const attachmentCount = keptAttachmentIds.length + prepared.length;

      if (!existing) {
        const circular = await tx.circular.create({
          data: {
            title: title || null,
            message: message || null,
            status: intent === "publish" ? "PUBLISHED" : "DRAFT",
            createdById: user.id,
            publishedAt: intent === "publish" ? now : null,
          },
          select: { id: true, status: true },
        });
        id = circular.id;
        isNewPublication = intent === "publish";
        await tx.adminAuditLog.create({
          data: {
            actorId: user.id,
            action: isNewPublication ? "CIRCULAR_PUBLISHED" : "CIRCULAR_CREATED",
            entityType: "Circular",
            entityId: id,
            meta: circularAuditMeta({
              title,
              status: circular.status,
              attachments: attachmentCount,
              message,
            }),
          },
        });
      } else {
        wasPublished = existing.status === "PUBLISHED";
        const nextStatus = intent === "publish" ? "PUBLISHED" : "DRAFT";
        const circular = await tx.circular.update({
          where: { id: existing.id },
          data: {
            title: title || null,
            message: message || null,
            status: nextStatus,
            publishedAt: nextStatus === "PUBLISHED" ? existing.publishedAt ?? now : null,
          },
          select: { id: true, status: true },
        });
        id = circular.id;
        isNewPublication = !wasPublished && nextStatus === "PUBLISHED";

        if (removeIds.size > 0) {
          await tx.circularAttachment.deleteMany({
            where: { circularId: existing.id, id: { in: [...removeIds] } },
          });
        }

        await tx.adminAuditLog.create({
          data: {
            actorId: user.id,
            action: isNewPublication ? "CIRCULAR_PUBLISHED" : "CIRCULAR_UPDATED",
            entityType: "Circular",
            entityId: id,
            meta: circularAuditMeta({
              title,
              status: circular.status,
              attachments: attachmentCount,
              message,
            }),
          },
        });
      }

      if (prepared.length > 0) {
        await tx.circularAttachment.createMany({
          data: attachmentRows(id, prepared),
        });
      }

      const displayTitle = circularDisplayTitle(title);
      if (isNewPublication) {
        const students = await tx.user.findMany({
          where: { role: "STUDENT", isActive: true },
          select: { id: true },
        });
        const studentIds = students.map((student) => student.id);
        if (studentIds.length > 0) {
          await tx.circularRead.createMany({
            data: studentIds.map((studentId) => ({
              circularId: id,
              studentId,
              isRead: false,
            })),
            skipDuplicates: true,
          });
          await notify(tx, studentIds, {
            type: "CIRCULAR_PUBLISHED",
            title: `New circular: ${displayTitle}`,
            body: circularNotificationBody(message),
            link: `/circulars/${id}`,
          });
        }
      } else if (wasPublished && intent === "publish") {
        await tx.notification.updateMany({
          where: { type: "CIRCULAR_PUBLISHED", link: `/circulars/${id}` },
          data: {
            title: `New circular: ${displayTitle}`,
            body: circularNotificationBody(message),
          },
        });
      }

      return { circularId: id, isNewPublication };
    });
  } catch (error) {
    console.error("saveCircularAction failed", error);
    return fail("The circular could not be saved. Please try again.");
  }

  revalidateCircularPaths(result.circularId);
  const notice =
    intent === "publish"
      ? result.isNewPublication
        ? "published"
        : "updated"
      : "draft";
  redirect(`/admin/circulars?notice=${notice}`);
}

export async function deleteCircularAction(formData: FormData): Promise<void> {
  const user = await getSession();
  if (!user || user.role !== "ADMIN") return;

  const id = text(formData, "id");
  if (!id) return;

  let deletedId: string | null = null;
  try {
    deletedId = await prisma.$transaction(async (tx) => {
      const circular = await tx.circular.findUnique({
        where: { id },
        select: {
          id: true,
          title: true,
          status: true,
          _count: { select: { attachments: true } },
        },
      });
      if (!circular) return null;

      await tx.notification.deleteMany({
        where: { type: "CIRCULAR_PUBLISHED", link: `/circulars/${circular.id}` },
      });
      await tx.circular.delete({ where: { id: circular.id } });
      await tx.adminAuditLog.create({
        data: {
          actorId: user.id,
          action: "CIRCULAR_DELETED",
          entityType: "Circular",
          entityId: circular.id,
          meta: circularAuditMeta({
            title: circular.title,
            status: circular.status,
            attachments: circular._count.attachments,
          }),
        },
      });
      return circular.id;
    });
  } catch (error) {
    console.error("deleteCircularAction failed", error);
    return;
  }

  if (!deletedId) return;
  revalidateCircularPaths(deletedId);
  redirect("/admin/circulars?notice=deleted");
}

/**
 * Called after a student opens a published circular. Marks the per-student
 * CircularRead row and the matching circular notification as read.
 */
export async function markCircularReadAction(circularId: string): Promise<{ ok: boolean }> {
  const user = await getSession();
  if (!user || user.role !== "STUDENT") return { ok: false };

  const id = String(circularId ?? "").trim();
  if (!id) return { ok: false };

  try {
    const circular = await prisma.circular.findFirst({
      where: { id, status: "PUBLISHED" },
      select: { id: true },
    });
    if (!circular) return { ok: false };

    const now = new Date();
    await prisma.$transaction(async (tx) => {
      const existing = await tx.circularRead.findUnique({
        where: { circularId_studentId: { circularId: circular.id, studentId: user.id } },
        select: { isRead: true },
      });
      if (!existing) {
        await tx.circularRead.create({
          data: {
            circularId: circular.id,
            studentId: user.id,
            isRead: true,
            readAt: now,
          },
        });
      } else if (!existing.isRead) {
        await tx.circularRead.update({
          where: { circularId_studentId: { circularId: circular.id, studentId: user.id } },
          data: { isRead: true, readAt: now },
        });
      }
      await tx.notification.updateMany({
        where: {
          userId: user.id,
          type: "CIRCULAR_PUBLISHED",
          link: `/circulars/${circular.id}`,
          readAt: null,
        },
        data: { readAt: now },
      });
    });
  } catch (error) {
    console.error("markCircularReadAction failed", error);
    return { ok: false };
  }

  revalidateCircularPaths(id);
  return { ok: true };
}
