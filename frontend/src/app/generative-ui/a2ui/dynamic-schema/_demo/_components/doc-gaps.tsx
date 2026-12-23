"use client";

/**
 * ADDED: not from the docs. The Dynamic Schema page's `renderers.tsx` snippet
 * starts at `export const myRenderers` and uses identifiers it never defines or
 * imports: the demo's `Card` family, `Badge`, `Button`, `DonutChart`,
 * `CHART_COLORS`, `CHART_TOOLTIP_STYLE`, `useSeenIndices` and `AnimatedBar`.
 * The page says "Use your own components in their place", so these are the
 * smallest stand-ins built from their usage in the snippet (same names, same
 * props). Card/Badge/Button reuse the harness's A2UI primitives.
 */
import React, { useRef } from "react";
import { Cell, Pie, PieChart as RechartsPieChart, ResponsiveContainer, Tooltip } from "recharts";

import { Badge, Button, Card } from "../../../_components/primitives";

export { Badge, Button, Card };

export function CardHeader({ children }: { children?: React.ReactNode }) {
  return <div className="flex flex-col gap-1 px-4 pt-4">{children}</div>;
}

export function CardTitle({ children }: { children?: React.ReactNode }) {
  return (
    <h3 className="text-sm font-semibold leading-none tracking-tight text-neutral-900 dark:text-slate-100">
      {children}
    </h3>
  );
}

export function CardDescription({ children }: { children?: React.ReactNode }) {
  return <p className="text-xs text-neutral-500 dark:text-slate-400">{children}</p>;
}

export function CardContent({ className = "", children }: { className?: string; children?: React.ReactNode }) {
  return <div className={`px-4 pb-4 pt-3 ${className}`}>{children}</div>;
}

export const CHART_COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#6366f1"];

export const CHART_TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "var(--background, #fff)",
  border: "1px solid var(--border, #e5e5e5)",
  borderRadius: 8,
  fontSize: 12,
};

/** A donut built on recharts' Pie, coloured with CHART_COLORS. */
export function DonutChart({ data }: { data: { label: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <RechartsPieChart>
        <Pie data={data} dataKey="value" nameKey="label" innerRadius={50} outerRadius={80} isAnimationActive={false}>
          {data.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
      </RechartsPieChart>
    </ResponsiveContainer>
  );
}

/** Remembers which bar indices were already drawn, so only new ones animate in. */
export function useSeenIndices() {
  const seen = useRef(new Set<number>());
  return {
    isNew(index: number) {
      if (seen.current.has(index)) return false;
      seen.current.add(index);
      return true;
    },
  };
}

/** A recharts bar shape that slides in (the snippet's `barSlideIn` keyframe) when `isNew`. */
export function AnimatedBar(props: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
  isNew?: boolean;
}) {
  const { x = 0, y = 0, width = 0, height = 0, fill, isNew } = props;
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={6}
      fill={fill}
      style={isNew ? { animation: "barSlideIn 0.5s ease-out" } : undefined}
    />
  );
}
