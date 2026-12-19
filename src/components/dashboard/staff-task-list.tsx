"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

import { Badge, priorityTone, statusTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Wrench } from "lucide-react";
import type { DemoIssue } from "@/lib/demo-data";

type Filter = "ALL" | "OPEN" | "IN_PROGRESS";

export function StaffTaskList({ issues }: { issues: DemoIssue[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return issues.filter((issue) => {
      const matchesFilter =
        filter === "ALL" ||
        (filter === "OPEN" ? issue.status === "ASSIGNED" : issue.status === "IN_PROGRESS");
      const matchesTerm =
        !term ||
        [issue.complaintId, issue.title, issue.location].some((value) => value.toLowerCase().includes(term));
      return matchesFilter && matchesTerm;
    });
  }, [filter, issues, query]);

  return (
    <div className="border-y border-line bg-paper/60">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
        <div className="relative min-w-[160px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-moss" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search ID or location"
            aria-label="Search tasks"
            className="h-10 w-full rounded-[14px] border border-line bg-paper pl-9 pr-3 text-[13px] text-forest outline-none placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
          />
        </div>
        <div className="flex items-center gap-1 rounded-[14px] border border-line bg-ivory p-1" role="group" aria-label="Filter tasks">
          {([
            ["ALL", "All"],
            ["OPEN", "Assigned"],
            ["IN_PROGRESS", "In progress"],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`min-h-10 cursor-pointer rounded-[12px] px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors duration-150 ${
                filter === value ? "bg-forest text-paper" : "text-ink-soft hover:bg-sage/60"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={Wrench} title="No tasks in this view" description="Try a different filter or search term." />
      ) : (
        <ul className="divide-y divide-line">
          {visible.map((issue) => {
            const open = expanded === issue.complaintId;
            return (
              <li key={issue.complaintId}>
                <button
                  type="button"
                  onClick={() => setExpanded(open ? null : issue.complaintId)}
                  aria-expanded={open}
                  className="flex w-full cursor-pointer items-start gap-3 px-4 py-4 text-left transition-colors duration-150 hover:bg-ivory/70 sm:px-5"
                >
                  <span
                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                      issue.priority === "CRITICAL" || issue.priority === "HIGH" ? "bg-alert" : "bg-moss"
                    }`}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-moss">
                      {issue.complaintId} · {issue.location}
                    </span>
                    <span className="mt-1 block text-sm font-medium leading-snug text-forest">{issue.title}</span>
                    <span className="mt-2 flex flex-wrap gap-2">
                      <Badge tone={priorityTone(issue.priority)}>{issue.priority}</Badge>
                      <Badge tone={statusTone(issue.status)}>{issue.status.replaceAll("_", " ")}</Badge>
                    </span>
                  </span>
                  <ChevronDown
                    className={`mt-1 h-4 w-4 shrink-0 text-moss transition-transform duration-150 ${open ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                </button>
                {open ? (
                  <div className="border-t border-line bg-ivory/60 px-4 py-3 sm:px-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-moss">Reported by</p>
                    <p className="mt-1 text-xs text-forest">{issue.reportedBy} · {issue.reportedAt}</p>
                    <p className="mt-2 text-xs text-ink-soft">
                      Work notes, completion photos and status updates arrive with the maintenance workflow in Phase 2.
                    </p>
                    <Button variant="secondary" size="sm" className="mt-3" onClick={() => setExpanded(null)}>
                      Close details
                    </Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
