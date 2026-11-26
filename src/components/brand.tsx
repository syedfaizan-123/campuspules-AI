import Link from "next/link";

export function Brand({
  compact = false,
  tone = "light",
  href = "/dashboard",
}: {
  compact?: boolean;
  tone?: "light" | "dark";
  href?: string;
}) {
  return (
    <Link href={href} className="group flex items-center gap-2.5" aria-label="CampusPulse AI home">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-forest">
        <svg viewBox="0 0 36 36" className="h-6 w-6" role="img" aria-label="Campus pulse">
          <circle cx="18" cy="18" r="14" fill="none" stroke="#DCE8DE" strokeOpacity="0.35" strokeWidth="1" />
          <path
            d="M5 19h6l3.5-8 5 16 4-10 2.5 4H31"
            fill="none"
            stroke="#E9A15B"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {compact ? null : (
        <span className="leading-tight">
          <span
            className={`block text-sm font-semibold tracking-[-0.01em] ${
              tone === "light" ? "text-rail" : "text-forest"
            }`}
          >
            CampusPulse <span className="text-pulse">AI</span>
          </span>
          <span
            className={`block font-mono text-[9px] uppercase tracking-[0.18em] ${
              tone === "light" ? "text-rail-muted" : "text-ink-soft"
            }`}
          >
            One campus · one platform
          </span>
        </span>
      )}
    </Link>
  );
}
