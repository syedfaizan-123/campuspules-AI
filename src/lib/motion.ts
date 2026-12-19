import type { CSSProperties } from "react";

/** Inline delay for the `.cp-rise` / `.cp-fill` utilities, capped so long lists don't crawl in. */
export function riseDelay(index: number, step = 45, max = 8): CSSProperties {
  return { "--cp-delay": `${Math.min(index, max) * step}ms` } as CSSProperties;
}
