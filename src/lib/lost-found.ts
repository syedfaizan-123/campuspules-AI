import type { ItemCategory } from "@prisma/client";

export const ITEM_CATEGORIES: ItemCategory[] = [
  "ELECTRONICS",
  "ID",
  "KEYS",
  "WALLET",
  "BAG",
  "BOOK",
  "CLOTHING",
  "OTHER",
];

export const ITEM_CATEGORY_LABELS: Record<ItemCategory, string> = {
  ELECTRONICS: "Electronics",
  ID: "ID card",
  KEYS: "Keys",
  WALLET: "Wallet",
  BAG: "Bag",
  BOOK: "Book",
  CLOTHING: "Clothing",
  OTHER: "Other",
};

export type AdminHandoverDetail = {
  method: "ADMIN_HANDOVER";
  ownerName: string;
  departmentName: string | null;
  handoverAt: Date;
  adminName: string;
  remarks: string | null;
};

export type OwnerConfirmationDetail = {
  method: "OWNER_CONFIRMATION";
  ownerName: string;
  confirmedAt: Date;
};

export type ReturnDetail = AdminHandoverDetail | OwnerConfirmationDetail;

export type LostItemView = {
  id: string;
  ownerId: string;
  name: string;
  category: ItemCategory;
  description: string;
  color: string | null;
  brand: string | null;
  imageUrl: string | null;
  lastSeenLocation: string;
  ownerName: string;
  ownerPhone: string | null;
  dateLost: Date;
  status: string;
  createdAt: Date;
  returnDetail: ReturnDetail | null;
};

export type FoundItemView = {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  color: string | null;
  brand: string | null;
  imageUrl: string | null;
  foundLocation: string;
  dateFound: Date;
  currentlyKeptAt: string;
  status: string;
  createdAt: Date;
  finderName: string;
  returnDetail: ReturnDetail | null;
};

export function itemStatusLabel(status: string) {
  if (status === "RETURNED") return "RETURNED TO OWNER";
  const words = status.toLowerCase().replaceAll("_", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function foundItemReportHref(foundItemId: string) {
  return `/lost-found/found-reports/${foundItemId}`;
}

export function itemCategoryLabel(category: string) {
  return ITEM_CATEGORY_LABELS[category as ItemCategory] ?? category.replaceAll("_", " ");
}

export function lostItemImageSrc(item: Pick<LostItemView, "id" | "imageUrl">) {
  return item.imageUrl ? `/api/lost-items/${item.id}/image` : null;
}

export function foundItemImageSrc(item: Pick<FoundItemView, "id" | "imageUrl">) {
  return item.imageUrl ? `/api/found-items/${item.id}/image` : null;
}

/**
 * A phone number shown publicly is only useful if it can be dialled. Keep the
 * display value exactly as the owner entered it, but strip formatting for the
 * tel: URI.
 */
export function phoneHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
