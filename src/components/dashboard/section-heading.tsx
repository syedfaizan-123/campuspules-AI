import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  aside,
  id,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  aside?: ReactNode;
  id?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-moss">{eyebrow}</p>
        ) : null}
        <h2
          id={id}
          className="mt-1 text-[21px] font-semibold leading-tight tracking-[-0.03em] text-forest sm:text-[24px]"
        >
          {title}
        </h2>
        {description ? <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">{description}</p> : null}
      </div>
      {aside ? <div className="shrink-0 pb-1">{aside}</div> : null}
    </div>
  );
}
