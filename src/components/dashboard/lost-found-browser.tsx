"use client";

import { useMemo, useState } from "react";
import { ScanSearch, Search, ShieldCheck, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ItemTile } from "@/components/dashboard/item-tile";
import { demoFoundItems, demoLostItems, demoMatches } from "@/lib/demo-data";

type Tab = "LOST" | "FOUND" | "MATCHES";

const tabs: { value: Tab; label: string; hint: string }[] = [
  { value: "LOST", label: "Lost", hint: "Owners are looking" },
  { value: "FOUND", label: "Found", hint: "Handed in on campus" },
  { value: "MATCHES", label: "Matches", hint: "Evidence-based suggestions" },
];

export function LostFoundBrowser() {
  const [tab, setTab] = useState<Tab>("LOST");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");

  const source = tab === "LOST" ? demoLostItems : demoFoundItems;
  const categories = useMemo(() => ["ALL", ...new Set(source.map((item) => item.category))], [source]);
  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return source.filter(
      (item) =>
        (category === "ALL" || item.category === category) &&
        (!term ||
          [item.name, item.id, item.location, item.color].some((value) =>
            value.toLowerCase().includes(term),
          )),
    );
  }, [category, query, source]);

  const active = query.length > 0 || category !== "ALL";
  const [featured, ...otherMatches] = demoMatches;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-x-6 border-b border-line" role="tablist" aria-label="Lost and found view">
        {tabs.map((item, index) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={tab === item.value}
            onClick={() => {
              setTab(item.value);
              setCategory("ALL");
            }}
            className={`-mb-px min-h-[52px] cursor-pointer border-b-2 px-1 text-left transition-colors duration-150 ${
              tab === item.value
                ? "border-pulse text-forest"
                : "border-transparent text-moss hover:text-forest"
            }`}
          >
            <span className="font-mono text-[9px] text-pulse">{String(index + 1).padStart(2, "0")}</span>
            <span className="ml-2 text-[15px] font-semibold">{item.label}</span>
            <span className="mt-0.5 block pl-7 font-mono text-[9px] uppercase tracking-[0.08em] text-moss">
              {item.hint}
            </span>
          </button>
        ))}
      </div>

      {tab === "MATCHES" ? (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <article className="border-y-2 border-pulse bg-paper p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-moss">
                    Featured case · {featured.id}
                  </p>
                  <h3 className="mt-2 text-[24px] font-semibold leading-tight tracking-[-0.035em] text-forest">
                    {featured.lost}
                    <span className="mx-2 font-normal text-pulse">→</span>
                    {featured.found}
                  </h3>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[40px] font-semibold leading-none tabular-nums tracking-[-0.05em] text-forest">
                    {featured.score}
                  </p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-moss">percent</p>
                </div>
              </div>
              <div className="mt-5 h-1.5 bg-line">
                <div
                  className="h-full bg-forest transition-[width] duration-150 ease-out"
                  style={{ width: `${featured.score}%` }}
                />
              </div>
              <ol className="mt-5 grid gap-3 sm:grid-cols-2">
                {featured.reasons.map((reason, index) => (
                  <li key={reason} className="flex items-start gap-2 text-[13px] text-ink-soft">
                    <span className="font-mono text-[10px] text-pulse">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {reason}
                  </li>
                ))}
              </ol>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                {featured.location}
              </p>
            </article>

            <aside className="border border-line bg-paper p-5">
              <p className="flex items-center gap-2 text-[15px] font-semibold text-forest">
                <ShieldCheck className="h-4 w-4 text-forest" aria-hidden />
                Evidence, not identity
              </p>
              <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
                Matches compare category, colour, description and proximity. Owner contact details stay private;
                claiming opens with the live recovery workflow in Phase 2.
              </p>
              <div className="mt-4 border-t border-line pt-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-moss">Other suggestions</p>
                {otherMatches.map((match) => (
                  <div key={match.id} className="flex items-baseline justify-between gap-3 border-b border-line py-2.5 last:border-0">
                    <span className="min-w-0 truncate text-[13px] text-forest">{match.lost}</span>
                    <span className="font-mono text-[11px] tabular-nums text-moss">{match.score}%</span>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Search ${tab.toLowerCase()} items`}
                aria-label={`Search ${tab.toLowerCase()} items`}
                className="h-11 w-full rounded-[4px] border border-line bg-paper pl-10 pr-3 text-sm text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
              />
            </div>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter by category"
              className="h-11 cursor-pointer rounded-[4px] border border-line bg-paper px-3 text-sm text-forest outline-none focus:border-forest focus:ring-2 focus:ring-pulse/30"
            >
              {categories.map((value) => (
                <option key={value} value={value}>
                  {value === "ALL" ? "All categories" : value}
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
              {visible.length} of {source.length} items
            </span>
          </div>

          {visible.length === 0 ? (
            <EmptyState
              icon={ScanSearch}
              title="Nothing here yet"
              description="Adjust the search or category to see more items."
            />
          ) : (
            <div className="border-y border-line px-1">
              {visible.map((item) => (
                <ItemTile key={item.id} item={item} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
