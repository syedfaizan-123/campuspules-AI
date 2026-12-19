import type { ReactNode } from "react";

export function PageHeading({
  eyebrow,
  title,
  description,
  aside,
}: {
  eyebrow: string;
  title: string;
  description: string;
  aside?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6 cp-rise">
      <div className="min-w-0">
        <p className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-moss">
          <span className="h-px w-8 bg-pulse" aria-hidden />
          {eyebrow}
        </p>
        <h1 className="mt-3 text-balance text-[36px] font-semibold leading-[1.02] tracking-[-0.045em] text-forest sm:text-[48px]">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-soft">{description}</p>
      </div>
      {aside ? <div className="shrink-0 pb-1">{aside}</div> : null}
    </div>
  );
}
