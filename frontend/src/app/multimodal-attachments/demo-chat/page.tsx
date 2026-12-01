"use client";

import { CopilotChat, useAgent } from "@copilotkit/react-core/v2";
import { useState } from "react";

import { DemoFrame } from "@/components/demo-frame";

const AGENT_ID = "multimodal-attachments";

/**
 * HARNESS: shows the content parts of the last user message, so you can see
 * the "How it works" step 3 shape (`[{type:"text"}, {type:"image", source}]`)
 * actually reach the agent.
 */
function LastUserParts() {
  const { agent } = useAgent({ agentId: AGENT_ID });
  const last = [...agent.messages].reverse().find((m) => m.role === "user");
  if (!last) return null;
  const parts =
    typeof last.content === "string"
      ? [{ type: "text" }]
      : (last.content ?? []).map((p) => {
          const src = "source" in p ? (p.source as { type?: string; mimeType?: string }) : undefined;
          return { type: p.type, source: src?.type, mimeType: src?.mimeType };
        });
  return (
    <p data-testid="multimodal-last-parts" className="truncate font-mono text-[11px] text-slate-500">
      last user message parts: {JSON.stringify(parts)}
    </p>
  );
}

export default function Page() {
  const [errors, setErrors] = useState<string[]>([]);

  return (
    <DemoFrame parentPath="/multimodal-attachments" subtitle={`agent: ${AGENT_ID}`}>
      <div className="mx-auto flex h-full w-full max-w-4xl flex-col">
        <div className="shrink-0 space-y-1 border-b border-slate-200 px-4 py-2 dark:border-slate-800">
          <LastUserParts />
          {errors.map((e, i) => (
            <p key={i} data-testid="multimodal-upload-error" className="text-xs text-rose-600">
              {e}
            </p>
          ))}
        </div>
        <div className="min-h-0 flex-1">
          {/* #region demo */}
          <CopilotChat
            agentId={AGENT_ID}
            attachments={{
              enabled: true,
              // DOC "Configuration"
              accept: "image/*,audio/*,video/*,application/pdf",
              maxSize: 10 * 1024 * 1024, // 10MB limit (default: 20MB)
              // DOC "Custom upload handler" — Base64 (inline) tab, verbatim.
              onUpload: async (file) => {
                const dataUrl = await new Promise<string>((resolve, reject) => {
                  const reader = new FileReader();
                  reader.onload = () => resolve(reader.result as string);
                  reader.onerror = () => reject(reader.error);
                  reader.readAsDataURL(file);
                });
                const base64 = dataUrl.split(",")[1];
                return {
                  type: "data",
                  value: base64,
                  mimeType: file.type,
                };
              },
              // DOC "Handling upload errors" — `toast.error` is not a dependency
              // here; HARNESS shows the message inline instead.
              onUploadFailed: (error) => {
                // error.reason: "file-too-large" | "invalid-type" | "upload-failed"
                setErrors((prev) => [...prev, `[${error.reason}] ${error.message}`]);
              },
            }}
            // DOC: errors after the message is sent. DOC DISCREPANCY (README §9):
            // CopilotChat's `onError` is typed as a union with the <div>'s DOM
            // `onError` (SyntheticEvent), so `event.code` / `event.error` fail
            // type-checking (TS2339). Body kept verbatim; the only change is
            // the HARNESS `: any` annotation that lets it compile.
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onError={(event: any) => {
              console.error(`[${event.code}]`, event.error.message);
              setErrors((prev) => [...prev, `[${event.code}] ${event.error.message}`]);
            }}
          />
          {/* #endregion demo */}
        </div>
      </div>
    </DemoFrame>
  );
}
