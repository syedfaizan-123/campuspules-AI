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

export type LostItemView = {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  imageUrl: string | null;
  lastSeenLocation: string;
  ownerName: string;
  dateLost: Date;
  status: string;
  createdAt: Date;
};

export function itemCategoryLabel(category: string) {
  return ITEM_CATEGORY_LABELS[category as ItemCategory] ?? category.replaceAll("_", " ");
}

export function lostItemImageSrc(item: Pick<LostItemView, "id" | "imageUrl">) {
  return item.imageUrl ? `/api/lost-items/${item.id}/image` : null;
}
