"use client";

import { useMemo, useState } from "react";
import { ClipboardList, Search, X } from "lucide-react";

import { Badge, priorityTone, statusTone } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import type { DemoIssue } from "@/lib/demo-data";

type Filter = "ALL" | "OPEN" | "RESOLVED";

const priorityDots: Record<string, string> = {
  CRITICAL: "bg-alert",
  HIGH: "bg-pulse",
  MEDIUM: "bg-sun",
  LOW: "bg-moss",
};

export function IssueTable({
  issues,
  title,
  description,
}: {
  issues: DemoIssue[];
  title: string;
  description?: string;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return issues.filter((issue) => {
      const matchesFilter =
        filter === "ALL" ||
        (filter === "RESOLVED"
          ? issue.status === "RESOLVED" || issue.status === "REJECTED"
          : issue.status !== "RESOLVED" && issue.status !== "REJECTED");
      const matchesTerm =
        !term ||
        [issue.complaintId, issue.title, issue.category, issue.location].some((value) =>
          value.toLowerCase().includes(term),
        );
      return matchesFilter && matchesTerm;
    });
  }, [filter, issues, query]);

  const active = query.length > 0 || filter !== "ALL";
  const tabs: { value: Filter; label: string }[] = [
    { value: "ALL", label: "All" },
    { value: "OPEN", label: "Open" },
    { value: "RESOLVED", label: "Resolved" },
  ];

  return (
    <Card>
      <CardHeader className="flex-wrap gap-3">
        <div>
          <CardTitle>{title}</CardTitle>
          {description ? <p className="mt-1 text-xs text-ink-soft">{description}</p> : null}
        </div>
        <span className="rounded-[12px] border border-line bg-ivory px-2 py-0.5 font-mono text-[11px] tabular-nums text-ink-soft">
          {visible.length} of {issues.length}
        </span>
      </CardHeader>

      <div className="flex flex-wrap items-center gap-3 border-y border-line px-5 py-3">
        <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-moss" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search ID, issue or location"
            aria-label="Search reports"
            className="h-10 w-full rounded-[14px] border border-line bg-paper pl-9 pr-3 text-[13px] text-forest outline-none transition-colors duration-150 placeholder:text-moss hover:border-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
          />
        </div>
        <div className="flex items-center gap-1 rounded-[14px] border border-line bg-ivory p-1" role="group" aria-label="Filter by status">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              aria-pressed={filter === tab.value}
              className={`min-h-10 cursor-pointer rounded-[12px] px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors duration-150 ${
                filter === tab.value
                  ? "bg-forest text-paper"
                  : "text-ink-soft hover:bg-sage/60 hover:text-forest"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {active ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("ALL");
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-[12px] px-2 py-1 text-xs text-ink-soft transition-colors duration-150 hover:bg-ivory hover:text-forest"
          >
            <X className="h-3 w-3" /> Clear
          </button>
        ) : null}
      </div>

      <CardContent className="px-0 pb-0">
        {visible.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No reports match your filters"
            description="Try a different search term or clear the filters to see all reports."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line bg-ivory/70 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Complaint ID</th>
                  <th className="px-5 py-2.5 font-medium">Issue</th>
                  <th className="px-5 py-2.5 font-medium">Location</th>
                  <th className="px-5 py-2.5 font-medium">Priority</th>
                  <th className="px-5 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((issue) => (
                  <tr key={issue.complaintId} className="transition-colors duration-150 hover:bg-ivory/70">
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-[11px] tabular-nums text-ink-soft">
                      {issue.complaintId}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-forest">{issue.title}</p>
                      <p className="mt-0.5 text-xs text-moss">{issue.category}</p>
                    </td>
                    <td className="px-5 py-3 text-ink-soft">{issue.location}</td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span className={`h-1.5 w-1.5 rounded-full ${priorityDots[issue.priority]}`} aria-hidden />
                        <Badge tone={priorityTone(issue.priority)}>{issue.priority}</Badge>
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={statusTone(issue.status)}>{issue.status.replaceAll("_", " ")}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
      {visible.length === 0 && active ? (
        <div className="flex justify-center border-t border-line px-5 py-3">
          <Button variant="secondary" size="sm" onClick={() => { setQuery(""); setFilter("ALL"); }}>
            Reset filters
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
