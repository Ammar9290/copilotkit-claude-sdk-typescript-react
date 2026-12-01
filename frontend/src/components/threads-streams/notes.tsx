import type { ReactNode } from "react";

import { Panel } from "@/components/ui";

/** Body paragraph used on the threads-streams notes pages. */
export function P({ children }: { children: ReactNode }) {
  return (
    <p className="mt-2 text-sm leading-relaxed text-slate-700 first:mt-0 dark:text-slate-300">
      {children}
    </p>
  );
}

/** The "Doc vs implementation" panel: one bullet per discrepancy found. */
export function Discrepancies({ items }: { items: ReactNode[] }) {
  return (
    <Panel title="Doc vs implementation" description="Every place the running code differs from, or had to fill in for, the doc page.">
      <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </Panel>
  );
}
