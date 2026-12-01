/**
 * HARNESS GLUE — minimal shadcn/ui-style `Badge` with the three variants the
 * doc's custom-catchall-renderer uses. The doc imports `./_components/badge`
 * but never publishes it.
 */
import type { HTMLAttributes } from "react";

const VARIANTS = {
  warning: "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200",
  secondary: "border-neutral-300 bg-neutral-100 text-neutral-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200",
  success: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
} as const;

export function Badge({
  variant = "secondary",
  className = "",
  ...p
}: HTMLAttributes<HTMLSpanElement> & { variant?: keyof typeof VARIANTS }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${VARIANTS[variant]} ${className}`}
      {...p}
    />
  );
}
