import Link from "next/link";
import type { ReactNode } from "react";

import { RouteHeader } from "@/components/route-header";
import { SourceCodeGroup } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

/**
 * HARNESS: the notes page every Components and surfaces sub-page shares: what it shows, the prompt,
 * the doc code in this repo, and how the harness differs from the doc.
 */
export function SubPageNotes({
  path,
  what,
  prompts,
  expect,
  fail,
  files,
  notes,
}: {
  path: string;
  what: ReactNode;
  prompts: string[];
  expect: ReactNode;
  fail?: ReactNode;
  files: string[];
  notes: ReactNode[];
}) {
  return (
    <>
      <RouteHeader path={path} />
      <Panel
        title="What it demonstrates"
        actions={
          <Link href={`${path}/demo-chat`} className="text-sm text-[var(--accent)] underline underline-offset-4">
            Open the demo →
          </Link>
        }
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{what}</p>
        <div className="mt-4">
          <TryIt prompts={prompts} expect={expect} fail={fail} />
        </div>
      </Panel>
      <Panel title="Doc code (React tab)">
        <SourceCodeGroup files={files.map((file) => ({ file }))} />
      </Panel>
      <Panel title="Doc vs implementation">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-300">
          <li>
            Backend: like the other sub-pages in this framework, the provider talks to the repo&apos;s own
            runtime at the doc&apos;s <code>/api/copilotkit</code>, whose <code>default</code> agent is the
            Quickstart&apos;s Claude Agent SDK agent. The pages publish no server code; the main page&apos;s
            TanStack sample server is broken as published (FINDINGS.md #2).
          </li>
          <li>
            The provider is nested in the demo route (each page passes its own <code>generativeUI</code>), with
            the Inspector handed to it, as on the main page.
          </li>
          {notes.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
