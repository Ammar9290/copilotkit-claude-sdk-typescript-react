"use client";

import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
// #region doc-schema
import { z } from "zod";

export const barChartPropsSchema = z.object({
  title: z.string().describe("Chart title"),
  description: z.string().describe("Brief description or subtitle"),
  data: z.array(
    z.object({
      label: z.string(),
      value: z.number(),
    }),
  ),
});
// #endregion doc-schema

/**
 * `BarChart` — the doc says it is "your own React component" built with
 * Recharts and never publishes it. This is the harness's: it reads only its
 * props (which may arrive partially while the tool call streams in).
 */
export type BarChartProps = z.infer<typeof barChartPropsSchema>;

export function BarChart({ title, description, data }: Partial<BarChartProps>) {
  return (
    <div
      data-testid="bar-chart-card"
      className="my-2 w-full rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <p data-testid="bar-chart-title" className="text-sm font-semibold text-slate-900 dark:text-slate-100">
        {title ?? "…"}
      </p>
      {description && <p className="mb-3 text-xs text-slate-500">{description}</p>}
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsBarChart data={data ?? []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" fontSize={11} />
            <YAxis fontSize={11} />
            <Tooltip />
            <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </RechartsBarChart>
        </ResponsiveContainer>
      </div>
      <p data-testid="bar-chart-count" className="mt-1 text-[10px] text-slate-400">
        {(data ?? []).length} bars
      </p>
    </div>
  );
}
