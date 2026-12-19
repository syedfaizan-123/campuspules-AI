import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

const variants: Record<Variant, string> = {
  primary:
    "bg-forest text-paper shadow-[0_1px_0_rgba(255,255,255,.12)_inset,0_12px_24px_-16px_rgba(0,0,0,.6)] hover:bg-forest/90",
  secondary:
    "border border-line bg-paper/70 text-forest shadow-[inset_0_0_0_1px_var(--cp-rim)] backdrop-blur-xl hover:bg-paper",
  ghost: "text-ink-soft hover:bg-sage/60 hover:text-forest",
  danger: "bg-alert text-paper hover:bg-[#8f3220]",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-xs",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-sm",
};

export function Button({ variant = "primary", size = "md", className = "", ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition duration-150 active:scale-[0.97] disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-ivory disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}
