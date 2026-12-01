"use client";

/**
 * The quickstart's "Confirm the connection" step (`curl {runtimeUrl}/info`),
 * run from the browser so the result is visible in the demo. Harness glue.
 */
import { useCopilotKit } from "@copilotkit/react-core/v2";
import { useEffect, useState } from "react";

import { INTELLIGENCE_RUNTIME_URL } from "./intelligence-provider";

type Info = {
  mode?: string;
  agents?: Record<string, unknown>;
  licenseStatus?: string;
};

export function RuntimeInfo() {
  const [info, setInfo] = useState<Info | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { copilotkit } = useCopilotKit();

  useEffect(() => {
    fetch(`${INTELLIGENCE_RUNTIME_URL}/info`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then(setInfo)
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div
      data-testid="runtime-info"
      data-mode={info?.mode ?? ""}
      className="rounded-md border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
    >
      <span className="font-semibold">GET {INTELLIGENCE_RUNTIME_URL}/info</span>{" "}
      {error ? (
        <span className="text-rose-600">failed: {error}</span>
      ) : !info ? (
        <span className="text-slate-500">loading…</span>
      ) : (
        <>
          mode:{" "}
          <code
            data-testid="runtime-mode"
            className={info.mode === "intelligence" ? "text-emerald-600" : "text-rose-600"}
          >
            {info.mode}
          </code>{" "}
          · agents: <code>{Object.keys(info.agents ?? {}).join(", ")}</code> · license:{" "}
          <code>{info.licenseStatus}</code> · provider connection:{" "}
          <code data-testid="runtime-connection">{String(copilotkit.runtimeConnectionStatus)}</code> · provider agents:{" "}
          <code>{Object.keys(copilotkit.agents ?? {}).join(", ")}</code>
        </>
      )}
    </div>
  );
}
