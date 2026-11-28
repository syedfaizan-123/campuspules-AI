"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, MapPin, Search } from "lucide-react";
import type { IssueCategory, IssueStatus, Priority } from "@prisma/client";

import { Badge, priorityTone, statusTone } from "@/components/ui/badge";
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
};

type StatusFilter = "ALL" | "OPEN" | "RESOLVED";

const spots = [
  { key: "Block A", x: 68, y: 26, label: "Block A", w: 15, h: 9 },
  { key: "Central Library", x: 32, y: 28, label: "Central Library", w: 20, h: 11 },
  { key: "Admin Block", x: 56, y: 46, label: "Admin Block", w: 16, h: 8 },
  { key: "Hostel B", x: 22, y: 48, label: "Hostel B", w: 13, h: 8 },
  { key: "Block C", x: 79, y: 58, label: "Block C", w: 14, h: 10 },
  { key: "Canteen", x: 48, y: 70, label: "Canteen", w: 12, h: 7 },
  { key: "Hostel A", x: 18, y: 74, label: "Hostel A", w: 13, h: 8 },
];

function spotFor(issue: MapIssue) {
  return spots.find((spot) => issue.building.toLowerCase().includes(spot.key.toLowerCase()));
}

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

  const markers = visible.map((issue, index) => {
    const spot = spotFor(issue);
    const sameSpot = visible.slice(0, index).filter((other) => spotFor(other)?.key === spot?.key).length;
    return {
      issue,
      x: spot ? spot.x + (sameSpot % 3) * 4 : 50,
      y: spot ? spot.y + (sameSpot % 2) * -5 : 50,
      resolved: issue.status === "RESOLVED",
      urgent: issue.priority === "CRITICAL" || issue.priority === "HIGH",
    };
  });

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
            className="h-11 w-full rounded-[4px] border border-line bg-paper pl-10 pr-3 text-sm text-forest outline-none transition-colors duration-150 placeholder:text-moss focus:border-forest focus:ring-2 focus:ring-pulse/30"
          />
        </div>
        <div
          className="flex items-center gap-1 rounded-[4px] border border-line bg-ivory p-1"
          role="group"
          aria-label="Filter map markers"
        >
          {(["ALL", "OPEN", "RESOLVED"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`min-h-11 cursor-pointer rounded-[3px] px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors duration-150 ${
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

      <div className="campus-grid relative aspect-[16/10] min-h-[320px] w-full bg-[#f1f4ee] sm:min-h-[360px]">
        <svg
          viewBox="0 0 100 62.5"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden
        >
          <rect x="1" y="1" width="98" height="60.5" fill="none" stroke="#73877A" strokeOpacity="0.28" strokeWidth="0.3" strokeDasharray="1 1.2" />
          <path d="M0 50 Q28 43 52 56 T100 45" fill="none" stroke="#DCE8DE" strokeWidth="7" />
          <path d="M26 0 Q31 30 22 62.5 M71 0 Q65 31 82 62.5" fill="none" stroke="#DCE8DE" strokeWidth="5" />
          <path d="M0 20 Q45 14 100 24" fill="none" stroke="#DCE8DE" strokeWidth="3" />
          <ellipse cx="11" cy="12" rx="10" ry="7" fill="#DCE8DE" opacity="0.8" />
          <ellipse cx="93" cy="52" rx="9" ry="8" fill="#DCE8DE" opacity="0.8" />
          {spots.map((spot, index) => (
            <g key={spot.key}>
              <rect
                x={spot.x - spot.w / 2}
                y={spot.y * 0.625 - spot.h / 2}
                width={spot.w}
                height={spot.h}
                rx="0.6"
                fill={index % 3 === 1 ? "#E8EFE8" : "#FFFFFF"}
                stroke="#73877A"
                strokeOpacity="0.65"
                strokeWidth="0.45"
              />
              <line
                x1={spot.x - spot.w / 2 + 1}
                y1={spot.y * 0.625 - spot.h / 2 + 1}
                x2={spot.x + spot.w / 2 - 1}
                y2={spot.y * 0.625 - spot.h / 2 + 1}
                stroke="#173D32"
                strokeOpacity="0.18"
                strokeWidth="0.35"
              />
            </g>
          ))}
          <circle cx="50" cy="34" r="2.4" fill="#E9A15B" opacity="0.18" />
          <circle cx="50" cy="34" r="0.7" fill="#E9A15B" />
        </svg>

        {spots.map((spot) => (
          <span
            key={spot.key}
            className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-forest/75"
            style={{ left: `${spot.x}%`, top: `${spot.y * 0.625 - 11}%` }}
            aria-hidden
          >
            {spot.label}
          </span>
        ))}

        {markers.map(({ issue, x, y, resolved, urgent }) => (
          <button
            key={issue.id}
            type="button"
            onClick={() => setSelectedId(issue.id)}
            aria-pressed={selectedId === issue.id}
            aria-label={`${issue.complaintId}: ${issue.title}, ${issue.building}, ${statusLabel(issue.status)}`}
            title={issue.title}
            className="group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center"
            style={{ left: `${x}%`, top: `${y * 0.625}%` }}
          >
            <span
              className={`h-3.5 w-3.5 rounded-full border-2 border-paper shadow-sm transition-transform duration-150 group-hover:scale-125 ${
                resolved ? "bg-moss" : urgent ? "bg-alert" : "bg-forest"
              } ${selectedId === issue.id ? "ring-2 ring-pulse ring-offset-1 ring-offset-paper" : ""}`}
              aria-hidden
            />
          </button>
        ))}

        <div className="pointer-events-none absolute right-3 top-3 flex flex-col items-center gap-1 rounded-[3px] border border-line bg-paper/95 px-2 py-1.5">
          <span className="font-mono text-[10px] font-semibold text-forest">N</span>
          <svg viewBox="0 0 8 14" className="h-3.5 w-2" aria-hidden>
            <path d="M4 0 L7 14 L4 10 L1 14 Z" fill="#173D32" />
          </svg>
        </div>

        <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[3px] border border-line bg-paper/95 px-3 py-2">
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
        {selected ? (
          <div className="flex flex-wrap items-start justify-between gap-3">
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
                className="inline-flex h-10 items-center gap-1.5 rounded-[4px] border border-line bg-paper px-3 text-[12px] font-medium text-forest transition-colors duration-150 hover:bg-ivory"
              >
                Open report
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        ) : (
          <p className="flex items-center gap-2 text-[13px] text-ink-soft">
            <MapPin className="h-4 w-4 text-moss" aria-hidden />
            Select a marker to inspect the report at that location.
          </p>
        )}
      </div>
    </div>
  );
}
