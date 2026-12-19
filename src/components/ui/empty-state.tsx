import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
      <span className="mb-3 rounded-full border border-line bg-paper/70 p-3 text-moss backdrop-blur-xl">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <p className="text-sm font-semibold text-forest">{title}</p>
      <p className="mt-1 max-w-sm text-xs text-ink-soft">{description}</p>
    </div>
  );
}
