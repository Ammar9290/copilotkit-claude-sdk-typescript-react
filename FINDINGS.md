# Findings: CopilotKit docs, Claude Agent SDK (TypeScript) + React

Open doc defects for https://docs.copilotkit.ai/claude-sdk-typescript (React / Next.js frontend, Claude Agent SDK agent server in Node), found by following each page verbatim in this harness. Numbers are stable IDs (code cites `FINDINGS.md #N`); gaps are removed findings.

Stack: `@copilotkit/react-core` / `@copilotkit/runtime` 1.89.0, `@ag-ui/client` 1.0.2 (pinned, per the Quickstart), `@ag-ui/claude-agent-sdk` 0.0.6, `@anthropic-ai/claude-agent-sdk` 0.2.141, `next` 16.3.0, `react` 19.2.8 · agent model `claude-opus-4-8` (the Quickstart's) · Node 24.19, npm 11 · Microsoft Windows 11 Pro · docs snapshot in `doc-snapshot/` (2026-11-20). CI installs npm `latest` CopilotKit / AG-UI each run.

## Dev blockers (seen with `npm run dev` and normal use of the page)

### [Headless Interrupts](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop/headless)
**#1 The page publishes no code for this framework, so the headless interrupt UI has to be guessed.**
- **Doc:** the page's code region `headless-promise-primitives` is missing for Claude Agent SDK (TypeScript); the Code tab's showcase file waits for an `on_interrupt` event.
- **Result:** the demo can only be reconstructed from the prose, and `@ag-ui/claude-agent-sdk` 0.0.6 never emits `on_interrupt`, so the showcase surface stays idle (source harness evidence).

### [Components and surfaces](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/components)
**#2 The agent never replies within 120s (no assistant message), so no component or surface renders.**
- **Result:** CI probe failed 2/2 and the recording failed (2026-12-07; ANTHROPIC key with credit); previously ✅ (new break, confirmed by two probe runs).

## Minor notes

- Quickstart: the unpinned `@ag-ui/claude-agent-sdk` install resolves to 0.0.9, which fails with ERESOLVE against the pinned `@anthropic-ai/claude-agent-sdk`; 0.0.6 used.
- MCP Apps: the doc's fallback URL `https://mcp.excalidraw.com` 308-redirects and the MCP client drops the server silently; `https://mcp.excalidraw.com/mcp` works.
- Next.js dev "N Issues" badge hidden with `devIndicators: false` (HARNESS, QA-RULES §1).

## Build-only

- `HttpAgent` from the pinned `@ag-ui/client` 1.0.2 does not type-check against runtime 1.89; sample type errors kept verbatim behind commented `@ts-expect-error` (source README §9).
