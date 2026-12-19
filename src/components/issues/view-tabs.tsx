"use client";

import Link from "next/link";
import { motion } from "motion/react";

export type ViewTab = { value: string; label: string; count?: number };

export function ViewTabs({
  basePath,
  views,
  current,
  params = {},
}: {
  basePath: string;
  views: ViewTab[];
  current: string;
  params?: Record<string, string | undefined>;
}) {
  function href(value: string) {
    const search = new URLSearchParams();
    for (const [key, entry] of Object.entries(params)) {
      if (entry) search.set(key, entry);
    }
    if (value && value !== "all") search.set("view", value);
    else search.delete("view");
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  return (
    <div className="flex gap-1 overflow-x-auto border-b border-line" role="tablist" aria-label="Report views">
      {views.map((view) => {
        const active = current === view.value;
        return (
          <Link
            key={view.value}
            href={href(view.value)}
            role="tab"
            aria-selected={active}
            className={`relative flex min-h-11 shrink-0 items-center gap-2 px-3 text-[12px] font-medium transition-colors duration-150 ${
              active ? "text-forest" : "text-ink-soft hover:text-forest"
            }`}
          >
            {view.label}
            {typeof view.count === "number" ? (
              <span
                className={`rounded-[12px] px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                  active ? "bg-forest text-paper" : "bg-ivory text-moss"
                }`}
              >
                {view.count}
              </span>
            ) : null}
            {active ? (
              <motion.span
                layoutId="view-tab-underline"
                className="absolute inset-x-0 bottom-0 h-0.5 bg-pulse"
                transition={{ type: "spring", stiffness: 520, damping: 40 }}
                aria-hidden
              />
            ) : null}
          </Link>
        );
      })}
    </div>
  );
}
