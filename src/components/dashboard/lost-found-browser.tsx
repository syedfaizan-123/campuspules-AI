"use client";

import { useMemo, useState } from "react";
import { ScanSearch, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ItemTile } from "@/components/dashboard/item-tile";
import { itemCategoryLabel, type LostItemView } from "@/lib/lost-found";
import { riseDelay } from "@/lib/motion";

export function LostFoundBrowser({
  items,
  currentUserId,
  isAdmin,
}: {
  items: LostItemView[];
  currentUserId: string;
  isAdmin: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");

  const categories = useMemo(() => ["ALL", ...new Set(items.map((item) => item.category))], [items]);
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items.filter(
      (item) =>
        (category === "ALL" || item.category === category) &&
        (!term ||
          [item.name, item.description, item.lastSeenLocation, item.ownerName, item.ownerPhone ?? "", item.color ?? "", item.brand ?? ""].some((value) =>
            value.toLowerCase().includes(term),
          )),
    );
  }, [category, items, query]);

  const active = query.length > 0 || category !== "ALL";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search lost items"
            aria-label="Search lost items"
            className="h-11 w-full rounded-[14px] border border-line bg-paper pl-10 pr-3 text-sm text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
          />
        </div>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
          className="h-11 cursor-pointer rounded-[14px] border border-line bg-paper px-3 text-sm text-forest outline-none focus:border-forest focus:ring-2 focus:ring-pulse/30"
        >
          {categories.map((value) => (
            <option key={value} value={value}>
              {value === "ALL" ? "All categories" : itemCategoryLabel(value)}
            </option>
          ))}
        </select>
        {active ? (
          <Button
            variant="ghost"
            onClick={() => {
              setQuery("");
              setCategory("ALL");
            }}
          >
            <X className="h-3.5 w-3.5" /> Reset
          </Button>
        ) : null}
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-moss">
          {visible.length} of {items.length} items
        </span>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={ScanSearch}
          title={items.length === 0 ? "No lost items yet" : "Nothing matches"}
          description={
            items.length === 0
              ? "Post a lost item to start the list."
              : "Adjust the search or category to see more items."
          }
        />
      ) : (
        <div className="border-y border-line px-1">
          {visible.map((item, index) => (
            <div key={item.id} className="cp-rise" style={riseDelay(index)}>
              <ItemTile item={item} currentUserId={currentUserId} isAdmin={isAdmin} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
