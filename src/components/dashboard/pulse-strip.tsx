export function PulseStrip({
  label,
  items,
}: {
  label: string;
  items: { label: string; value: string | number; note?: string }[];
}) {
  return (
    <section
      aria-label={label}
      className="relative overflow-hidden rounded-md bg-evergreen text-rail"
    >
      <div className="campus-grid pointer-events-none absolute inset-0 opacity-45" aria-hidden />
      <svg
        viewBox="0 0 300 60"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full opacity-30"
        aria-hidden
      >
        <path
          d="M0 44 C40 44 48 16 74 16 C98 16 100 52 128 52 C152 52 156 30 180 30 C204 30 208 46 232 46 C258 46 264 24 300 24"
          fill="none"
          stroke="#E9A15B"
          strokeWidth="1.5"
        />
      </svg>
      <div className="relative flex flex-wrap items-stretch">
        <div className="flex w-full items-center gap-2 border-b border-paper/10 px-5 py-3 sm:w-auto sm:border-b-0 sm:border-r sm:px-6">
          <span className="live-dot h-2 w-2 rounded-full bg-pulse" aria-hidden />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-rail-accent">{label}</span>
        </div>
        <div className="grid w-full grid-cols-2 divide-x divide-paper/10 sm:grid-cols-4 sm:divide-y-0 md:w-auto md:flex md:flex-1">
          {items.map((item) => (
            <div
              key={item.label}
              className="border-b border-paper/10 px-5 py-4 last:border-b-0 sm:border-b-0 md:flex-1 md:px-6"
            >
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-rail-muted">
                {item.label}
              </p>
              <p className="mt-2 text-[30px] font-semibold tabular-nums leading-none tracking-[-0.04em]">
                {item.value}
              </p>
              {item.note ? <p className="mt-2 text-[12px] text-rail-muted">{item.note}</p> : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
