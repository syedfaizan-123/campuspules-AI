"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ItemCategory } from "@prisma/client";

import { ITEM_CATEGORIES } from "@/lib/lost-found";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { prepareImages, removeStoredImages, storeLostItemImage, UploadError } from "@/lib/uploads";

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
function parseDateLost(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime()) || todayIso(date) !== value) return null;
  return date;
}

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
  dateLost: z
    .string()
    .trim()
    .refine((value) => parseDateLost(value) !== null, "Choose a valid date lost.")
    .refine((value) => value <= todayIso(), "Date lost cannot be in the future.")
    .transform((value) => new Date(`${value}T00:00:00`)),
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
    lastSeenLocation: text(formData, "lastSeenLocation"),
    ownerName: text(formData, "ownerName"),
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

  let itemId: string;
  try {
    const item = await prisma.lostItem.create({
      data: {
        userId: user.id,
        name: input.name,
        ownerName: input.ownerName,
        category: input.category,
        description: input.description,
        lastSeenLocation: input.lastSeenLocation,
        dateLost: input.dateLost,
        status: "LOST",
        imageUrl: null,
      },
      select: { id: true },
    });
    itemId = item.id;
  } catch (error) {
    console.error("createLostItemAction failed", error);
    return fail("The lost item could not be saved. Please try again.");
  }

  if (photo) {
    let stored;
    try {
      stored = await storeLostItemImage(itemId, photo);
      await prisma.lostItem.update({
        where: { id: itemId },
        data: { imageUrl: stored.storageKey },
      });
    } catch (error) {
      console.error("createLostItemAction photo save failed", error);
      await prisma.lostItem.delete({ where: { id: itemId } }).catch(() => undefined);
      if (stored) await removeStoredImages([stored]).catch(() => undefined);
      return fail("The photo could not be saved. Please try again.");
    }
  }

  revalidatePath("/lost-found");
  redirect("/lost-found?posted=1");
}
