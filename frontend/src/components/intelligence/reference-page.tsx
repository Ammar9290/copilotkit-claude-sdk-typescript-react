import Link from "next/link";
import type { ReactNode } from "react";

import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Callout, CodeBlock, Panel } from "@/components/ui";

/**
 * Shared layout for this group's reference / premium notes pages (hosting,
 * plans, channels, analytics...): what the page covers, why it is not
 * runnable here, the doc's code samples, and where the runnable parts live.
 */
export function ReferencePage({
  path,
  about,
  premium,
  samples = [],
  files = [],
  discrepancies = [],
  related = [],
}: {
  path: string;
  about: ReactNode;
  /** Text for the "requires premium / not testable locally" callout. */
  premium?: ReactNode;
  samples?: { code: string; filename: string; language?: string }[];
  files?: string[];
  discrepancies?: ReactNode[];
  related?: { href: string; label: string }[];
}) {
  return (
    <>
      <RouteHeader path={path} />
      <Panel title="What this page covers">
        <div className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{about}</div>
        {premium && (
          <div className="mt-4">
            <Callout tone="premium" title="Requires premium / not testable locally">
              {premium}
            </Callout>
          </div>
        )}
        {related.length > 0 && (
          <p className="mt-4 text-sm">
            Tested live on:{" "}
            {related.map((r, i) => (
              <span key={r.href}>
                {i > 0 && " · "}
                <Link href={r.href} className="text-[var(--accent)] underline">
                  {r.label}
                </Link>
              </span>
            ))}
          </p>
        )}
      </Panel>
      {samples.length > 0 && (
        <Panel title="Doc code samples" description="As printed on the doc page; shown for reference, not executed here.">
          <div className="space-y-4">
            {samples.map((s) => (
              <CodeBlock key={s.filename} code={s.code} filename={s.filename} language={s.language} />
            ))}
          </div>
        </Panel>
      )}
      {files.length > 0 && (
        <Panel title="Where this harness implements it">
          <SourceCodeGroup files={files.map((file) => ({ file }))} />
        </Panel>
      )}
      <Panel title="Doc vs implementation">
        {discrepancies.length ? (
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">
            {discrepancies.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-600 dark:text-slate-400">No discrepancies: nothing on this page is executed.</p>
        )}
      </Panel>
    </>
  );
}
