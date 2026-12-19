export function ProgressBar({ label, count, share }: { label: string; count: number; share: number }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-medium text-forest">{label}</span>
        <span className="font-mono tabular-nums text-ink-soft">{count} reports</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-sage/80">
        <div className="h-full rounded-full bg-forest transition-[width] duration-500 ease-out" style={{ width: `${share}%` }} />
      </div>
    </div>
  );
}
