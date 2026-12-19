"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, MapPin, Search } from "lucide-react";
import type { IssueCategory, IssueStatus, Priority } from "@prisma/client";

import { Badge, priorityTone, statusTone } from "@/components/ui/badge";
import { GoogleCampusMap } from "@/components/issues/google-campus-map";
import { categoryLabel, statusLabel } from "@/lib/domain";

export type MapIssue = {
  id: string;
  complaintId: string;
  title: string;
  building: string;
  area: string | null;
  status: IssueStatus;
  priority: Priority;
  category: IssueCategory;
  lat?: number | null;
  lng?: number | null;
};

type StatusFilter = "ALL" | "OPEN" | "RESOLVED";

export function IssueMap({ issues }: { issues: MapIssue[] }) {
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return issues.filter((issue) => {
      const matchesFilter =
        filter === "ALL" ||
        (filter === "OPEN"
          ? issue.status !== "RESOLVED" && issue.status !== "REJECTED"
          : issue.status === "RESOLVED");
      const matchesTerm =
        !term ||
        [issue.complaintId, issue.title, issue.building, issue.area ?? "", issue.category].some(
          (value) => value.toLowerCase().includes(term),
        );
      return matchesFilter && matchesTerm;
    });
  }, [filter, issues, query]);

  const selected = visible.find((issue) => issue.id === selectedId) ?? null;

  return (
    <div className="overflow-hidden border border-line bg-paper">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search location or issue"
            aria-label="Search map"
            className="h-11 w-full rounded-[14px] border border-line bg-paper pl-10 pr-3 text-sm text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
          />
        </div>
        <div
          className="flex items-center gap-1 rounded-[14px] border border-line bg-ivory p-1"
          role="group"
          aria-label="Filter map markers"
        >
          {(["ALL", "OPEN", "RESOLVED"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`min-h-11 cursor-pointer rounded-[12px] px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors duration-150 ${
                filter === value
                  ? "bg-forest text-paper"
                  : "text-ink-soft hover:bg-sage/60 hover:text-forest"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.12em] text-moss">
          {visible.length} markers
        </span>
      </div>

      <div className="relative aspect-[16/10] min-h-[340px] w-full overflow-hidden bg-[#efefed] sm:min-h-[420px]">
        <GoogleCampusMap
          issues={visible}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        <div className="pointer-events-none absolute left-3 top-3 max-w-[calc(100%-4.5rem)] rounded-[14px] border border-line bg-paper/95 px-3 py-2 shadow-sm backdrop-blur-xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-moss">
            University BDT College of Engineering
          </p>
          <p className="mt-0.5 text-[11px] text-ink-soft">
            Davangere, Karnataka · approximate building positions
          </p>
        </div>

        <div className="pointer-events-none absolute bottom-10 left-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[12px] border border-line bg-paper/95 px-3 py-2 shadow-sm backdrop-blur-xl">
          {[
            { label: "High / critical", color: "bg-alert" },
            { label: "Standard", color: "bg-forest" },
            { label: "Resolved", color: "bg-moss" },
          ].map((item) => (
            <span
              key={item.label}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-soft"
            >
              <span className={`h-2 w-2 rounded-full ${item.color}`} aria-hidden />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <div className="min-h-[104px] border-t border-line px-4 py-4 sm:px-5">
        <AnimatePresence mode="wait" initial={false}>
          {selected ? (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-moss">
                  {selected.complaintId} · {selected.building}
                  {selected.area ? ` · ${selected.area}` : ""}
                </p>
                <p className="mt-1.5 text-[15px] font-semibold tracking-tight text-forest">{selected.title}</p>
                <p className="mt-1 text-[12px] text-ink-soft">{categoryLabel(selected.category)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={priorityTone(selected.priority)}>{selected.priority}</Badge>
                <Badge tone={statusTone(selected.status)}>{statusLabel(selected.status)}</Badge>
                <Link
                  href={`/issues/${selected.id}`}
                  className="inline-flex h-10 items-center gap-1.5 rounded-[14px] border border-line bg-paper px-3 text-[12px] font-medium text-forest transition-colors duration-150 hover:bg-ivory"
                >
                  Open report
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2 text-[13px] text-ink-soft"
            >
              <MapPin className="h-4 w-4 text-moss" aria-hidden />
              Select a marker to inspect the report at that location.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
