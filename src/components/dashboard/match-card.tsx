import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { DemoMatch } from "@/lib/demo-data";

export function MatchCard({ match }: { match: DemoMatch }) {
  return (
    <div className="border-b border-line py-4 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold tracking-tight text-forest">{match.lost}</p>
          <p className="mt-0.5 truncate text-[13px] text-ink-soft">Found: {match.found}</p>
        </div>
        <Badge tone={match.score >= 80 ? "success" : "warning"} className="tabular-nums">
          {match.score}%
        </Badge>
      </div>
      <div className="mt-3 h-1 bg-line">
        <div
          className="h-full bg-forest transition-[width] duration-150 ease-out"
          style={{ width: `${match.score}%` }}
        />
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
        {match.reasons.map((reason) => (
          <li key={reason} className="inline-flex items-center gap-1 text-[11px] text-ink-soft">
            <Check className="h-3 w-3 text-forest" aria-hidden />
            {reason}
          </li>
        ))}
      </ul>
    </div>
  );
}
