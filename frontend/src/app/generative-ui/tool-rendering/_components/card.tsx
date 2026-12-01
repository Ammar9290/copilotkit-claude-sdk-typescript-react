/**
 * HARNESS GLUE — minimal shadcn/ui-style `Card` parts. The doc's
 * custom-catchall-renderer imports `./_components/card` but never publishes it
 * (it says the renderer "uses the shadcn/ui Card and Badge components").
 */
import type { HTMLAttributes } from "react";

const cx = (...c: (string | undefined)[]) => c.filter(Boolean).join(" ");

export function Card({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("rounded-xl border border-neutral-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900", className)} {...p} />;
}
export function CardHeader({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("flex flex-col space-y-1.5 px-4", className)} {...p} />;
}
export function CardTitle({ className, ...p }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cx("font-semibold leading-none", className)} {...p} />;
}
export function CardDescription({ className, ...p }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cx("text-sm text-neutral-500", className)} {...p} />;
}
export function CardContent({ className, ...p }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("p-4", className)} {...p} />;
}
