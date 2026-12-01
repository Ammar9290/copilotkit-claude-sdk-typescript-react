import type { ReactNode } from "react";

import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

/**
 * Shared skeleton for the "backend-runtime" group's notes pages:
 * header → what it demonstrates + Try it → (page-specific panels) →
 * the real source files → doc-vs-implementation list.
 */
export function Notes({
  path,
  what,
  tryIt,
  sources,
  discrepancies,
  premium,
  children,
}: {
  path: string;
  what: ReactNode;
  tryIt?: { prompts: string[]; expect: ReactNode; fail?: ReactNode };
  sources: { file: string; region?: string }[];
  discrepancies: ReactNode[];
  /** "requires premium / not testable locally" callout text. */
  premium?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <>
      <RouteHeader path={path} />
      {premium && (
        <Callout tone="premium" title="Not testable locally">
          {premium}
        </Callout>
      )}
      <Panel title="What it demonstrates">
        <div className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{what}</div>
        {tryIt && (
          <div className="mt-4">
            <TryIt {...tryIt} />
          </div>
        )}
      </Panel>
      {children}
      <Panel title="Implementation" description="The files below are read from disk — this is the code that runs.">
        <SourceCodeGroup files={sources} />
      </Panel>
      <Panel title="Doc vs implementation">
        {discrepancies.length === 0 ? (
          <p className="text-sm text-slate-600">No discrepancies found.</p>
        ) : (
          <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
            {discrepancies.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
