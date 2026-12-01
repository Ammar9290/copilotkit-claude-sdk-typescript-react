"use client";

import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";
import { useState } from "react";

import { Tabs } from "@/components/backend-runtime/tabs";
import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

/**
 * /deploy/aws-lambda — https://docs.copilotkit.ai/claude-sdk-typescript/deploy/aws-lambda
 *
 * The doc's own Lambda handlers, invoked by a local Function-URL / REST-API
 * emulator (`/api/copilotkit-aws-lambda`, harness glue: it supplies the
 * `awslambda` global and builds the event). The provider is the doc's
 * "Point the frontend at it" sample with the Function URL origin replaced by
 * the emulator path. The stream timeline shows whether SSE chunks arrive
 * progressively (streaming) or all at once (buffered).
 */
const EMULATOR = "/api/copilotkit-aws-lambda";

function Chat({ variant }: { variant: "function-url" | "rest" }) {
  return (
    // #region doc-frontend
    <CopilotKit
      runtimeUrl={`${EMULATOR}/api/copilotkit`} // doc: "https://<url-id>.lambda-url.<region>.on.aws/api/copilotkit"
      headers={variant === "rest" ? { "x-lambda-variant": "rest" } : undefined} // harness: pick the handler
      enableInspector={nestedInspectorSetting}
    >
      <CopilotChat className="h-full" />
    </CopilotKit>
    // #endregion doc-frontend
  );
}

/** `curl -N` equivalent: when does each chunk of the run response arrive? */
function StreamTimeline() {
  const [rows, setRows] = useState<{ ms: number; bytes: number; types: string }[]>([]);
  const [info, setInfo] = useState("");
  return (
    <div className="h-full space-y-2 overflow-auto p-4 text-xs">
      <p className="text-slate-500">
        The doc: <code>curl -N</code> on the run endpoint should print SSE events progressively. This
        posts one run through the emulated Function URL and timestamps every chunk as it arrives.
      </p>
      <button
        data-testid="stream-check"
        className="rounded-md border border-slate-300 px-2 py-1 font-mono dark:border-slate-700"
        onClick={async () => {
          setRows([]);
          setInfo("running…");
          const t0 = performance.now();
          const res = await fetch(`${EMULATOR}/api/copilotkit/agent/default/run`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              threadId: crypto.randomUUID(),
              runId: crypto.randomUUID(),
              messages: [{ id: "m1", role: "user", content: "Count from 1 to 15 in words, comma separated." }],
              tools: [],
              context: [],
              state: {},
              forwardedProps: {},
            }),
          });
          const reader = res.body!.getReader();
          const dec = new TextDecoder();
          const got: { ms: number; bytes: number; types: string }[] = [];
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const text = dec.decode(value);
            const types = [...new Set([...text.matchAll(/"type":"([A-Z_]+)"/g)].map((m) => m[1]))].join(",");
            got.push({ ms: Math.round(performance.now() - t0), bytes: value.length, types });
            setRows([...got]);
          }
          const span = got.length ? got[got.length - 1].ms - got[0].ms : 0;
          setInfo(
            `HTTP ${res.status} · x-lambda-emulator: ${res.headers.get("x-lambda-emulator")} · ${got.length} chunks over ${span} ms → ${
              got.length > 3 && span > 200 ? "STREAMED progressively" : "arrived in one piece (buffered)"
            }`,
          );
        }}
      >
        POST /api/copilotkit/agent/default/run (Function URL)
      </button>
      <p data-testid="stream-verdict" className="font-semibold">
        {info}
      </p>
      <table className="font-mono">
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} data-testid="stream-chunk">
              <td className="pr-3 text-right text-slate-400">+{r.ms}ms</td>
              <td className="pr-3 text-right">{r.bytes}B</td>
              <td className="text-slate-500">{r.types}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Page() {
  return (
    <DemoFrame parentPath="/deploy/aws-lambda" subtitle="doc handlers · local Lambda emulator">
      <Tabs
        tabs={[
          { id: "function-url", label: "Function URL handler (streaming)", render: () => <Chat variant="function-url" /> },
          { id: "rest", label: "REST API handler (payload 1.0)", render: () => <Chat variant="rest" /> },
          { id: "timeline", label: "Streaming check", render: () => <StreamTimeline /> },
        ]}
      />
    </DemoFrame>
  );
}
