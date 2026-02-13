import type { ButtonHTMLAttributes } from "react";
import { clsx } from "clsx";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
  isLoading?: boolean;
};

const variantMap: Record<NonNullable<Props["variant"]>, string> = {
  primary: "bg-emerald-500 text-slate-950 hover:bg-emerald-400",
  danger: "bg-rose-500 text-slate-950 hover:bg-rose-400",
  secondary: "bg-slate-800 text-slate-100 hover:bg-slate-700",
};

export function Button({
  variant = "primary",
  isLoading,
  className,
  disabled,
  children,
  ...rest
}: Props) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-slate-300/30 disabled:opacity-50 disabled:cursor-not-allowed";

  const variantClass = variantMap[variant];

  return (
    <button
      className={clsx(base, variantClass, className)}
      disabled={disabled || isLoading}
      {...rest}
    >
      {isLoading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
      )}
      {children}
    </button>
  );
}
