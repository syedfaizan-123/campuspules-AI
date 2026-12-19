import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  ISSUE_CATEGORIES,
  ISSUE_STATUSES,
  PRIORITIES,
  categoryLabel,
  priorityLabel,
  statusLabel,
} from "@/lib/domain";
import type { IssueQuery } from "@/lib/issues";

const fieldClass =
  "h-11 w-full rounded-[14px] border border-line bg-paper px-3 text-sm text-forest outline-none transition-colors duration-150 focus:border-forest focus:ring-2 focus:ring-pulse/30";

export function IssueFilters({
  basePath,
  query,
  buildings,
  departments,
  showDates = false,
  hidden = {},
}: {
  basePath: string;
  query: IssueQuery;
  buildings: string[];
  departments?: { id: string; name: string }[];
  showDates?: boolean;
  hidden?: Record<string, string | undefined>;
}) {
  const clearParams = new URLSearchParams();
  for (const [key, value] of Object.entries(hidden)) {
    if (value) clearParams.set(key, value);
  }
  const clearHref = clearParams.size > 0 ? `${basePath}?${clearParams}` : basePath;

  return (
    <form action={basePath} method="get" className="border-y border-line bg-paper/60 px-4 py-4 sm:px-5">
      {Object.entries(hidden).map(([key, value]) =>
        value ? <input key={key} type="hidden" name={key} value={value} /> : null,
      )}

      <div className="flex items-center gap-2 pb-3">
        <SlidersHorizontal className="h-4 w-4 text-moss" aria-hidden />
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-moss">
          Filter reports
        </p>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <label htmlFor="filter-q" className="sr-only">
            Search reports
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-moss"
              aria-hidden
            />
            <input
              id="filter-q"
              name="q"
              type="search"
              defaultValue={query.q ?? ""}
              placeholder="Search title, description, ID or place"
              className={`${fieldClass} pl-9`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-status" className="sr-only">
            Status
          </label>
          <select id="filter-status" name="status" defaultValue={query.status ?? ""} className={fieldClass}>
            <option value="">All statuses</option>
            {ISSUE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {statusLabel(status)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-priority" className="sr-only">
            Priority
          </label>
          <select
            id="filter-priority"
            name="priority"
            defaultValue={query.priority ?? ""}
            className={fieldClass}
          >
            <option value="">All priorities</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priorityLabel(priority)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-category" className="sr-only">
            Category
          </label>
          <select
            id="filter-category"
            name="category"
            defaultValue={query.category ?? ""}
            className={fieldClass}
          >
            <option value="">All categories</option>
            {ISSUE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {categoryLabel(category)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-building" className="sr-only">
            Building
          </label>
          <select
            id="filter-building"
            name="building"
            defaultValue={query.building ?? ""}
            className={fieldClass}
          >
            <option value="">All buildings</option>
            {buildings.map((building) => (
              <option key={building} value={building}>
                {building}
              </option>
            ))}
          </select>
        </div>

        {departments ? (
          <div>
            <label htmlFor="filter-department" className="sr-only">
              Department
            </label>
            <select
              id="filter-department"
              name="department"
              defaultValue={query.department ?? ""}
              className={fieldClass}
            >
              <option value="">All departments</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {showDates ? (
          <>
            <div>
              <label
                htmlFor="filter-from"
                className="mb-1 block font-mono text-[9px] uppercase tracking-[0.12em] text-moss"
              >
                From
              </label>
              <input
                id="filter-from"
                name="from"
                type="date"
                defaultValue={query.from ?? ""}
                className={fieldClass}
              />
            </div>
            <div>
              <label
                htmlFor="filter-to"
                className="mb-1 block font-mono text-[9px] uppercase tracking-[0.12em] text-moss"
              >
                To
              </label>
              <input
                id="filter-to"
                name="to"
                type="date"
                defaultValue={query.to ?? ""}
                className={fieldClass}
              />
            </div>
          </>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm">
          Apply filters
        </Button>
        <Link
          href={clearHref}
          className="inline-flex h-10 items-center rounded-[14px] px-3 text-xs font-medium text-ink-soft transition-colors duration-150 hover:bg-sage/40 hover:text-forest"
        >
          Clear
        </Link>
      </div>
    </form>
  );
}
