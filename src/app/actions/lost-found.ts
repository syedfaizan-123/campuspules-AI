"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma, type ItemCategory } from "@prisma/client";

import { formatDateTime } from "@/lib/format";
import { foundItemReportHref, ITEM_CATEGORIES } from "@/lib/lost-found";
import { MATCH_THRESHOLD, scoreLostFoundMatch, type MatchSide } from "@/lib/lost-found-matching";
import { notify } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import {
  buildStoredFoundItemImage,
  buildStoredLostItemImage,
  prepareImages,
  UploadError,
} from "@/lib/uploads";

export type ActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
};

function fail(error: string): ActionState {
  return { error };
}

function fieldErrors(error: z.ZodError): ActionState {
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
  return formData.getAll(name).filter((value): value is File => value instanceof File);
}

function todayIso(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Returns a local-midnight date, or null for impossible dates like 2026-02-31.
function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime()) || todayIso(date) !== value) return null;
  return date;
}

function parseDateTime(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function dateField(label: string) {
  return z
    .string()
    .trim()
    .refine((value) => parseDate(value) !== null, `Choose a valid date ${label}.`)
    .refine((value) => value <= todayIso(), `Date ${label} cannot be in the future.`)
    .transform((value) => new Date(`${value}T00:00:00`));
}

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

const ownerPhoneSchema = z
  .string()
  .trim()
  .min(7, "Add a phone number the finder can call.")
  .max(20, "Keep the phone number under 20 characters.")
  .regex(/^[0-9+()\-\s.]+$/, "Enter a valid phone number.")
  .refine(
    (value) => {
      const digits = value.match(/\d/g)?.length ?? 0;
      return digits >= 7 && digits <= 15;
    },
    "Enter a valid phone number with 7–15 digits.",
  );

const createSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Add the item name.")
    .max(120, "Keep the item name under 120 characters."),
  category: z.enum(ITEM_CATEGORIES as [ItemCategory, ...ItemCategory[]], { error: "Choose a category." }),
  description: z
    .string()
    .trim()
    .min(10, "Describe the item in at least 10 characters.")
    .max(1000, "Keep the description under 1000 characters."),
  color: optionalText(60),
  brand: optionalText(60),
  lastSeenLocation: z
    .string()
    .trim()
    .min(2, "Add where the item was last seen.")
    .max(160, "Keep the location under 160 characters."),
  ownerName: z
    .string()
    .trim()
    .min(2, "Add the owner's name.")
    .max(120, "Keep the owner's name under 120 characters."),
  ownerPhone: ownerPhoneSchema,
  dateLost: dateField("lost"),
});

export async function createLostItemAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getSession();
  if (!user) return fail("Your session expired. Sign in again.");

  const parsed = createSchema.safeParse({
    name: text(formData, "name"),
    category: text(formData, "category"),
    description: text(formData, "description"),
    color: text(formData, "color"),
    brand: text(formData, "brand"),
    lastSeenLocation: text(formData, "lastSeenLocation"),
    ownerName: text(formData, "ownerName"),
    ownerPhone: text(formData, "ownerPhone"),
    dateLost: text(formData, "dateLost"),
  });
  if (!parsed.success) return fieldErrors(parsed.error);
  const input = parsed.data;

  let photo;
  try {
    const prepared = await prepareImages(filesFrom(formData, "photo"), 1);
    photo = prepared[0] ?? null;
  } catch (error) {
    return fail(error instanceof UploadError ? error.message : "The photo could not be read.");
  }

  try {
    await prisma.$transaction(async (tx) => {
      const item = await tx.lostItem.create({
        data: {
          userId: user.id,
          name: input.name,
          ownerName: input.ownerName,
          ownerPhone: input.ownerPhone,
          category: input.category,
          description: input.description,
          color: input.color || null,
          brand: input.brand || null,
          lastSeenLocation: input.lastSeenLocation,
          dateLost: input.dateLost,
          status: "LOST",
          imageUrl: null,
        },
        select: { id: true },
      });

      if (photo) {
        const stored = buildStoredLostItemImage(item.id, photo);
        await tx.lostItem.update({
          where: { id: item.id },
          data: {
            imageUrl: stored.storageKey,
            imageData: stored.data,
            imageMimeType: stored.mimeType,
          },
        });
      }

      // If found reports already exist, surface the most likely matches as soon
      // as the lost report is posted. Matching is secondary to saving the item,
      // so a failure here must not discard the report.
      try {
        const foundItems = await tx.foundItem.findMany({
          where: { status: { in: ["FOUND", "POTENTIAL_MATCH"] } },
          select: {
            id: true,
            name: true,
            category: true,
            description: true,
            color: true,
            brand: true,
            foundLocation: true,
            dateFound: true,
            imageUrl: true,
          },
        });

        const lostSide: MatchSide = {
          id: item.id,
          name: input.name,
          category: input.category,
          description: input.description,
          color: input.color || null,
          brand: input.brand || null,
          location: input.lastSeenLocation,
          date: input.dateLost,
          hasImage: Boolean(photo),
        };

        let matchCount = 0;
        for (const found of foundItems) {
          const result = scoreLostFoundMatch(lostSide, {
            id: found.id,
            name: found.name,
            category: found.category,
            description: found.description,
            color: found.color,
            brand: found.brand,
            location: found.foundLocation,
            date: found.dateFound,
            hasImage: Boolean(found.imageUrl),
          });
          if (result.score < MATCH_THRESHOLD) continue;

          await tx.itemMatch.upsert({
            where: { lostItemId_foundItemId: { lostItemId: item.id, foundItemId: found.id } },
            create: {
              lostItemId: item.id,
              foundItemId: found.id,
              score: result.score,
              reasons: result.reasons,
            },
            update: { score: result.score, reasons: result.reasons },
          });
          matchCount += 1;
        }

        if (matchCount > 0) {
          await tx.lostItem.update({
            where: { id: item.id },
            data: { status: "POTENTIAL_MATCH" },
          });
          await notify(tx, [user.id], {
            type: "POTENTIAL_MATCH",
            title: `Possible match for ${input.name}`,
            body: `${matchCount} found item report${matchCount === 1 ? "" : "s"} may match your lost item.`,
            link: "/lost-found",
          });
        }
      } catch (error) {
        console.error("createLostItemAction matching failed", error);
      }
    });
  } catch (error) {
    console.error("createLostItemAction failed", error);
    return fail("The lost item could not be saved. Please try again.");
  }

  revalidatePath("/lost-found");
  revalidatePath("/notifications");
  redirect("/lost-found?posted=1");
}

export async function updateLostItemPhoneAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getSession();
  if (!user) return fail("Your session expired. Sign in again.");

  const parsed = z
    .object({
      lostItemId: z.string().trim().min(1, "Lost item not found."),
      ownerPhone: ownerPhoneSchema,
    })
    .safeParse({
      lostItemId: text(formData, "lostItemId"),
      ownerPhone: text(formData, "ownerPhone"),
    });
  if (!parsed.success) return fieldErrors(parsed.error);

  try {
    const updated = await prisma.lostItem.updateMany({
      where: { id: parsed.data.lostItemId, userId: user.id },
      data: { ownerPhone: parsed.data.ownerPhone },
    });
    if (updated.count === 0) {
      return fail("You can only update the phone number on your own lost item.");
    }
  } catch (error) {
    console.error("updateLostItemPhoneAction failed", error);
    return fail("The phone number could not be saved. Please try again.");
  }

  revalidatePath("/lost-found");
  return { success: "Phone number updated. Finders can now contact you directly." };
}

class HandoverError extends Error {}
class DirectReturnError extends Error {}
class FoundReportError extends Error {}

const directReceiptSchema = z.object({
  lostItemId: z.string().trim().min(1, "Lost item not found."),
  receiptConfirmed: z.literal("yes", {
    error: "Confirm that you have received the item.",
  }),
});

export async function confirmOwnerReceiptAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getSession();
  if (!user) return fail("Your session expired. Sign in again.");

  const parsed = directReceiptSchema.safeParse({
    lostItemId: text(formData, "lostItemId"),
    receiptConfirmed: text(formData, "receiptConfirmed"),
  });
  if (!parsed.success) return fieldErrors(parsed.error);
  const input = parsed.data;

  try {
    await prisma.$transaction(async (tx) => {
      const lost = await tx.lostItem.findUnique({
        where: { id: input.lostItemId },
        select: { id: true, status: true, userId: true },
      });
      if (!lost) throw new DirectReturnError("Lost item not found.");
      if (lost.userId !== user.id) {
        throw new DirectReturnError("Only the owner of this lost item can confirm receipt.");
      }
      if (lost.status === "RETURNED") {
        throw new DirectReturnError("This item has already been returned to its owner.");
      }

      const existing = await tx.itemRecovery.findFirst({
        where: { lostItemId: lost.id },
        select: { id: true },
      });
      if (existing) {
        throw new DirectReturnError("This item has already been marked as returned.");
      }

      await tx.itemRecovery.create({
        data: {
          lostItemId: lost.id,
          foundItemId: null,
          returnedToUserId: lost.userId,
          confirmedById: user.id,
          returnMethod: "OWNER_CONFIRMATION",
          recoveredAt: new Date(),
          departmentName: null,
          note: null,
        },
      });

      await tx.lostItem.update({
        where: { id: lost.id },
        data: { status: "RETURNED" },
      });
    });
  } catch (error) {
    if (error instanceof DirectReturnError) return fail(error.message);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return fail("This item has already been marked as returned.");
    }
    console.error("confirmOwnerReceiptAction failed", error);
    return fail("Your receipt could not be confirmed. Please try again.");
  }

  revalidatePath("/lost-found");
  return { success: "Receipt confirmed. The item is now marked as returned to owner." };
}

const handoverSchema = z.object({
  foundItemId: z.string().trim().min(1, "Found item not found."),
  lostItemId: z.string().trim().min(1, "Choose the owner's lost report."),
  departmentName: z
    .string()
    .trim()
    .min(2, "Add the owner's department.")
    .max(120, "Keep the department name under 120 characters."),
  handoverAt: z
    .string()
    .trim()
    .refine((value) => parseDateTime(value) !== null, "Choose a valid handover date and time."),
  remarks: optionalText(500),
  physicalReturnConfirmed: z.literal("yes", {
    error: "Confirm that the physical item has actually been returned.",
  }),
});

export async function confirmHandoverAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getSession();
  if (!user) return fail("Your session expired. Sign in again.");
  if (user.role !== "ADMIN") return fail("Only an administrator can confirm a handover.");

  const parsed = handoverSchema.safeParse({
    foundItemId: text(formData, "foundItemId"),
    lostItemId: text(formData, "lostItemId"),
    departmentName: text(formData, "departmentName"),
    handoverAt: text(formData, "handoverAt"),
    remarks: text(formData, "remarks"),
    physicalReturnConfirmed: text(formData, "physicalReturnConfirmed"),
  });
  if (!parsed.success) return fieldErrors(parsed.error);
  const input = parsed.data;
  const handoverAt = parseDateTime(input.handoverAt);
  if (!handoverAt) return fail("Choose a valid handover date and time.");

  try {
    await prisma.$transaction(async (tx) => {
      const found = await tx.foundItem.findUnique({
        where: { id: input.foundItemId },
        select: { id: true, name: true, status: true },
      });
      if (!found) throw new HandoverError("Found item not found.");
      if (found.status === "RETURNED") {
        throw new HandoverError("This item has already been returned to its owner.");
      }

      const lost = await tx.lostItem.findUnique({
        where: { id: input.lostItemId },
        select: { id: true, name: true, status: true, userId: true },
      });
      if (!lost) throw new HandoverError("The selected lost report was not found.");
      if (lost.status === "RETURNED") {
        throw new HandoverError("This lost report has already been marked as returned.");
      }

      const match = await tx.itemMatch.findUnique({
        where: {
          lostItemId_foundItemId: { lostItemId: lost.id, foundItemId: found.id },
        },
        select: { id: true },
      });
      if (!match) {
        throw new HandoverError("Choose a lost report linked to this found item.");
      }

      const existing = await tx.itemRecovery.findFirst({
        where: {
          OR: [{ foundItemId: found.id }, { lostItemId: lost.id }],
        },
        select: { id: true },
      });
      if (existing) {
        throw new HandoverError("A handover has already been confirmed for this item.");
      }

      await tx.itemRecovery.create({
        data: {
          lostItemId: lost.id,
          foundItemId: found.id,
          returnedToUserId: lost.userId,
          confirmedById: user.id,
          returnMethod: "ADMIN_HANDOVER",
          recoveredAt: handoverAt,
          departmentName: input.departmentName,
          note: input.remarks || null,
        },
      });

      await tx.lostItem.update({
        where: { id: lost.id },
        data: { status: "RETURNED" },
      });
      await tx.foundItem.update({
        where: { id: found.id },
        data: { status: "RETURNED" },
      });

      await notify(tx, [lost.userId], {
        type: "ITEM_RETURNED",
        title: `Item returned to owner: ${found.name}`,
        body: `The administrator confirmed that ${found.name} was handed over to its owner on ${formatDateTime(handoverAt)}.`,
        link: foundItemReportHref(found.id),
      });
    });
  } catch (error) {
    if (error instanceof HandoverError) return fail(error.message);
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return fail("A handover has already been confirmed for this item.");
    }
    console.error("confirmHandoverAction failed", error);
    return fail("The handover could not be confirmed. Please try again.");
  }

  revalidatePath("/lost-found");
  revalidatePath(`/lost-found/found-reports/${input.foundItemId}`);
  revalidatePath("/notifications");
  redirect(`/lost-found/found-reports/${input.foundItemId}?handover=1`);
}

const foundSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Add the item name.")
    .max(120, "Keep the item name under 120 characters."),
  category: z.enum(ITEM_CATEGORIES as [ItemCategory, ...ItemCategory[]], { error: "Choose a category." }),
  description: z
    .string()
    .trim()
    .min(10, "Describe the item in at least 10 characters.")
    .max(1000, "Keep the description under 1000 characters."),
  color: optionalText(60),
  brand: optionalText(60),
  foundLocation: z
    .string()
    .trim()
    .min(2, "Add where the item was found.")
    .max(160, "Keep the location under 160 characters."),
  dateFound: dateField("found"),
  approxTimeFound: optionalText(40),
  currentlyKeptAt: z
    .string()
    .trim()
    .min(2, "Tell the administrator where the item is being kept.")
    .max(160, "Keep this under 160 characters."),
  lostItemId: optionalText(80),
});

export async function createFoundItemAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await getSession();
  if (!user) return fail("Your session expired. Sign in again.");

  const parsed = foundSchema.safeParse({
    name: text(formData, "name"),
    category: text(formData, "category"),
    description: text(formData, "description"),
    color: text(formData, "color"),
    brand: text(formData, "brand"),
    foundLocation: text(formData, "foundLocation"),
    dateFound: text(formData, "dateFound"),
    approxTimeFound: text(formData, "approxTimeFound"),
    currentlyKeptAt: text(formData, "currentlyKeptAt"),
    lostItemId: text(formData, "lostItemId"),
  });
  if (!parsed.success) return fieldErrors(parsed.error);
  const input = parsed.data;

  let photo;
  try {
    const prepared = await prepareImages(filesFrom(formData, "photo"), 1);
    photo = prepared[0] ?? null;
  } catch (error) {
    return fail(error instanceof UploadError ? error.message : "The photo could not be read.");
  }

  try {
    await prisma.$transaction(async (tx) => {
      const linkedLostItemId = input.lostItemId || null;
      if (linkedLostItemId) {
        const linked = await tx.lostItem.findUnique({
          where: { id: linkedLostItemId },
          select: { id: true, status: true },
        });
        if (linked?.status === "RETURNED") {
          throw new FoundReportError(
            "This item has already been returned to its owner and cannot be reported again.",
          );
        }
        if (!linked) {
          // A stale link must not block a valid found report.
          input.lostItemId = "";
        }
      }

      const found = await tx.foundItem.create({
        data: {
          userId: user.id,
          name: input.name,
          category: input.category,
          description: input.description,
          color: input.color || null,
          brand: input.brand || null,
          foundLocation: input.foundLocation,
          dateFound: input.dateFound,
          approxTimeFound: input.approxTimeFound || null,
          currentlyKeptAt: input.currentlyKeptAt,
          heldByFinder: true,
          handedToOffice: false,
          status: "FOUND",
          imageUrl: null,
        },
        select: { id: true },
      });

      if (photo) {
        const stored = buildStoredFoundItemImage(found.id, photo);
        await tx.foundItem.update({
          where: { id: found.id },
          data: {
            imageUrl: stored.storageKey,
            imageData: stored.data,
            imageMimeType: stored.mimeType,
          },
        });
      }

      const lostItems = await tx.lostItem.findMany({
        where: { status: { in: ["LOST", "POTENTIAL_MATCH"] } },
        select: {
          id: true,
          userId: true,
          name: true,
          category: true,
          description: true,
          color: true,
          brand: true,
          lastSeenLocation: true,
          dateLost: true,
          imageUrl: true,
          status: true,
        },
      });

      const foundSide: MatchSide = {
        id: found.id,
        name: input.name,
        category: input.category,
        description: input.description,
        color: input.color || null,
        brand: input.brand || null,
        location: input.foundLocation,
        date: input.dateFound,
        hasImage: Boolean(photo),
      };

      // Every active lost report in the same category is notified, regardless
      // of how closely the descriptions match. Matching only helps explain the
      // suggestion and must never gate or replace category notifications.
      const sameCategoryOwners = new Map<string, string>();
      for (const lost of lostItems) {
        const result = scoreLostFoundMatch(
          {
            id: lost.id,
            name: lost.name,
            category: lost.category,
            description: lost.description,
            color: lost.color,
            brand: lost.brand,
            location: lost.lastSeenLocation,
            date: lost.dateLost,
            hasImage: Boolean(lost.imageUrl),
          },
          foundSide,
        );

        const isLinked = lost.id === linkedLostItemId;
        const isSameCategory = lost.category === input.category;
        if (!isSameCategory && result.score < MATCH_THRESHOLD && !isLinked) continue;

        const reasons = isLinked
          ? [...result.reasons, "Finder reported this found item from the lost report"]
          : result.reasons;

        await tx.itemMatch.upsert({
          where: { lostItemId_foundItemId: { lostItemId: lost.id, foundItemId: found.id } },
          create: {
            lostItemId: lost.id,
            foundItemId: found.id,
            score: result.score,
            reasons,
          },
          update: { score: result.score, reasons },
        });

        if (lost.status === "LOST") {
          await tx.lostItem.update({
            where: { id: lost.id },
            data: { status: "POTENTIAL_MATCH" },
          });
        }

        if (isSameCategory) {
          sameCategoryOwners.set(lost.userId, lost.name);
        }
      }

      const foundLink = foundItemReportHref(found.id);
      const ownerIds = [...sameCategoryOwners.keys()];
      if (ownerIds.length > 0) {
        const alreadyNotified = await tx.notification.findMany({
          where: {
            userId: { in: ownerIds },
            type: "POTENTIAL_MATCH",
            link: foundLink,
          },
          select: { userId: true },
        });
        const notifiedIds = new Set(alreadyNotified.map((notification) => notification.userId));
        const recipients = ownerIds.filter((ownerId) => !notifiedIds.has(ownerId));

        if (recipients.length > 0) {
          await notify(tx, recipients, {
            type: "POTENTIAL_MATCH",
            title: "Possible Match Found!",
            body: "Someone has reported finding an item in the same category as your lost item. Please check the found-item details and verify whether it belongs to you.",
            link: foundLink,
          });
        }
      }

      const admins = await tx.user.findMany({
        where: { role: "ADMIN", isActive: true },
        select: { id: true },
      });
      await notify(
        tx,
        admins.map((admin) => admin.id),
        {
          type: "POTENTIAL_MATCH",
          title: `Found item reported: ${input.name}`,
          body: `${input.category.toLowerCase().replaceAll("_", " ")} · ${input.foundLocation} · kept at ${input.currentlyKeptAt}`,
          link: "/lost-found",
        },
      );
    });
  } catch (error) {
    if (error instanceof FoundReportError) return fail(error.message);
    console.error("createFoundItemAction failed", error);
    return fail("The found item could not be saved. Please try again.");
  }

  revalidatePath("/lost-found");
  revalidatePath("/notifications");
  redirect("/lost-found?found=1");
}
