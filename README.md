# CopilotKit + Claude Agent SDK (TypeScript) Test Suite

A navigable, working test harness for the CopilotKit ↔ Claude Agent SDK (TypeScript) integration — one route per page of the docs, each running the thing its page teaches.

| | |
|---|---|
| **Doc sync date** | 2026-11-20 — the doc tree was re-discovered and every page re-fetched on this date. Drift checks after that: `doc-snapshot/manifest.json` → `syncedAt` (see *Doc drift detection*). |
| **Docs tracked** | <https://docs.copilotkit.ai/claude-sdk-typescript> |
| **Frontend** | `@copilotkit/react-core` / `runtime` / `voice` / `a2ui-renderer` / `learning` / `sqlite-runner` **1.89.0** (v2 surface), `@ag-ui/client` 1.0.2 (pinned, per the Quickstart), Next.js 16.3.0, React 19.2.8 |
| **Backend** | `@ag-ui/claude-agent-sdk` **0.0.6**, `@anthropic-ai/claude-agent-sdk` 0.2.141 (`^0.2.58`), `@ag-ui/core` / `encoder` / `client` 1.0.2, Express 5.3, zod 4 |
| **Status** | 79 routes — **34 working · 27 partial · 1 broken · 17 reference** (§8). Live count on `/status`, computed from `nav-config.ts`. |
| **Type check** | `tsc --noEmit` is clean in `frontend/`, `backend/` and `autorecorder/`. Where a doc snippet does not type-check it is kept verbatim behind a commented `@ts-expect-error` and listed in §9. |
| **Recordings** | All **62/62** demo clips recorded 2026-11-20 on `claude-opus-4-8` (`npm run manifest:check` → 0 stale, 0 missing). `autorecorder/videos/MANIFEST.md` lists them; the `.webm` files themselves are not committed. See *Recording the demos*. |
| **CI** | none configured |

---

## 2. Overview

The Claude Agent SDK integration runs a Claude agent in your own Node process and exposes it to CopilotKit over the AG-UI protocol through `ClaudeAgentAdapter` from `@ag-ui/claude-agent-sdk`. The Next app never calls Anthropic itself: it talks to a Copilot Runtime route, which forwards each run to the agent server as an `HttpAgent`.

This repo turns every page under `docs.copilotkit.ai/claude-sdk-typescript` into a route, following the sidebar as restructured in November 2026 — Getting Started, Chat, Threads, Generative UI, Interactivity, Intelligence, Backend and Deployment. Each route has two halves: a **notes page** (what the doc prescribes, what runs here, where they differ, with the running source read live off disk) and a **demo** at `<route>/demo-chat` (the chrome-free surface you actually test).

It is a QA instrument, not a showcase. The doc code is used as published; where it is incomplete or wrong the route is marked Partial or Broken and says exactly why rather than being quietly patched. §9 is that list.

Out of scope by decision: the **Concepts** and **Troubleshooting** sidebar groups (reference prose with nothing to run — §10 still translates the troubleshooting content into this repo's symptoms). Pages from the previous doc structure that no longer exist (Agent Config, Programmatic Control, A2UI fixed/dynamic schema) are retired, not deleted: their code is under `frontend/src/_retired/` and `backend/_retired/`, excluded from type-checking, and their nav entries are commented out in `frontend/src/lib/nav/harness.ts`.

---

## 3. Architecture

```
Browser  (one root <CopilotKit runtimeUrl="/api/copilotkit" agent="default">,
          plus nested providers on routes that need their own runtime)
  │  AG-UI over HTTP / SSE
  ▼
Next.js frontend  :3000
  ├─ /api/copilotkit/[[...slug]]            shared runtime — `default` (the Quickstart's
  │                                          agent) + one HttpAgent per shared doc route
  ├─ /api/copilotkit-threads/[[...slug]]    Intelligence mode, one agent (threads, streams)
  ├─ /api/copilotkit-intelligence/...       Intelligence + memory + learning
  ├─ /api/copilotkit-voice/...              + TranscriptionService (Whisper)
  ├─ /api/copilotkit-{a2ui,components,mcp-apps,ogui,declarative-*}/...  per-feature runtimes
  └─ /api/copilotkit-{copilot-runtime,auth,agent-runner,custom-agent,...}/  Backend pages
        │  HttpAgent → http://localhost:8000/<agent-id>
        ▼
Node agent server  :8000  (Express 5, backend/src/agent-server.ts)
  ├─ POST /          the Quickstart's server, verbatim (agent "claude-sdk-typescript")
  ├─ POST /<id>      45 more agents: a ClaudeAgentAdapter each, or the doc's
  │                  runWithClaudeAgentSdk + buildBackendToolServer bridge for backend tools
  └─ GET /health, GET /agents
        │
        ▼
Claude Agent SDK (spawns the bundled Claude CLI)  →  Anthropic API  (claude-opus-4-8)
```

**Backend language: TypeScript on Node.** Both processes are Node, but they are two separate processes on two ports — the agent server is not a Next route.

Why so many runtimes: an Intelligence-mode runtime opens a realtime thread channel for every agent it advertises, so the Threads / Intelligence routes each get a runtime that advertises one agent. Feature flags that change what the runtime injects (A2UI tool injection, open generative UI, MCP apps middleware, transcription) get their own runtime so they cannot leak into other pages. A few Backend pages (Lambda, AgentCore, BuiltInAgent, custom AG-UI agents) are about the runtime itself and run their own.

Worth knowing because it explains much of §9: `ClaudeAgentAdapter` does more than the docs describe. It turns the frontend's tools into an in-process MCP server, appends `useAgentContext` entries and shared state to the system prompt, adds its own `ag_ui_update_state` tool that emits `STATE_SNAPSHOT`, and (0.0.6) strips the `mcp__…__` prefix from tool names before they reach the browser.

---

## 4. Prerequisites

| Requirement | Version | Why |
|---|---|---|
| Node.js | 20+ (built and tested on 24.19) | Both processes. The Quickstart says 20+. |
| npm | 10+ (tested on 11.17) | Lockfiles are npm's. npm 11 asks you to approve install scripts — see Setup. |
| Anthropic API key | — | **Required.** The Claude Agent SDK's CLI child process reads `ANTHROPIC_API_KEY`. |
| CopilotKit Intelligence key | — | Optional, but the Threads, AG-UI Streams and Intelligence routes need it (`CPK_INTELLIGENCE_API_KEY`). Free Developer tier works; some Intelligence features need entitlements the Developer tier does not report (§9). |
| OpenAI API key | — | Optional: Whisper on `/voice`, and the BuiltInAgent examples on the Backend pages (`openai:` models). Every Claude route ignores it. |
| Playwright Chromium | via `npx playwright install chromium` | Only for `autorecorder/`. |

No framework CLI is required. The Quickstart's `npx copilotkit@latest init --framework claude-sdk-typescript` path needs a CopilotKit login and creates a hosted project; this repo follows the doc's hand-wired *bring-your-own-agent* path instead (§9 compares the two).

---

## 5. Setup

```bash
# 1. Clone
git clone <this-repo> claude-sdk-typescript
cd claude-sdk-typescript

# 2. Frontend dependencies (approve better-sqlite3's native build when npm 11 asks)
cd frontend && npm install && npm approve-scripts better-sqlite3 && npm rebuild better-sqlite3 && cd ..

# 3. Backend dependencies
cd backend && npm install && cd ..

# 4. Environment
cp .env.example backend/.env          # fill in ANTHROPIC_API_KEY
cp .env.example frontend/.env.local   # fill in what you need (below)

# 5. (only for recordings)
cd autorecorder && npm install && npx playwright install chromium && cd ..
```

`.env.example` is one file for both processes, split into marked blocks; each process ignores keys it does not read.

| Variable | Where | Required | What it does |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | `backend/.env` (+ `frontend/.env.local` for the AI-SDK / BuiltInAgent examples that call Anthropic from the Next process — Learned Skills, Custom Agent) | **yes** | Authenticates the Claude Agent SDK. Nothing runs without it. |
| `CLAUDE_MODEL` | `backend/.env` | no | Model for every agent. Defaults to `claude-opus-4-8`, the Quickstart's value. |
| `AGENT_PORT` | `backend/.env` | no | Agent server port, default `8000`. Change together with `AGENT_URL`. |
| `ENABLE_CLAUDEAI_MCP_SERVERS` | `backend/.env` | **recommended: `false`** | Stops the Agent SDK's CLI from loading the claude.ai connectors signed in on this machine (Gmail, Drive, Asana…). Without it every agent sees and can announce your personal connectors (§9). |
| `AGENT_URL` | `frontend/.env.local` | no | Where runtimes forward runs. Default `http://localhost:8000`. |
| `CPK_INTELLIGENCE_API_KEY` | `frontend/.env.local` | for Threads / Intelligence | CopilotKit Intelligence project key. Server-side only — never `NEXT_PUBLIC_`. |
| `CPK_TELEMETRY_ID` | `frontend/.env.local` | no | Read by `@copilotkit/runtime` itself as its telemetry identity (no repo code touches it). Opt out of telemetry entirely with `COPILOTKIT_TELEMETRY_DISABLED=true`. |
| `COPILOTKIT_LICENSE_TOKEN` | `frontend/.env.local` | no | Passed to the Threads runtime as `licenseToken` only if set. Not needed with a cloud Intelligence key — the Threads Drawer is unlocked without it (§9). |
| `OPENAI_API_KEY` | `frontend/.env.local` | no | Whisper on `/voice`; BuiltInAgent `openai:` examples on Backend pages. |
| `MCP_SERVER_URL` | `frontend/.env.local` | no | MCP Apps server. Defaults to `https://mcp.excalidraw.com/mcp` (the doc's own fallback URL fails — §9). |
| `NEXT_PUBLIC_DEMO_USER_ID` / `_NAME` | `frontend/.env.local` | no | The identity `identifyUser` reads, so threads and memories scope per user. |
| `NEXT_PUBLIC_COPILOTKIT_INSPECTOR` | `frontend/.env.local` | no | `off` disables the Inspector overlay app-wide. |

**Default ports:** frontend `3000`, backend `8000`. Backend > Runtime Server Adapter starts throwaway servers on `4240–4252` while its demo is open.

---

## 6. Running the project

Two terminals — the processes are independent.

```bash
# Terminal 1 — agent server
cd backend && npm run dev
```

```
◇ injected env (3) from .env
Claude Agent SDK listening on http://localhost:8000
  model:  claude-opus-4-8
  agents: default at / + 45 mounted at /<agent-id>
```

```bash
# Terminal 2 — frontend
cd frontend && npm run dev
```

```
▲ Next.js 16.3.0 (Turbopack)
- Local:         http://localhost:3000
✓ Ready in 2.4s
```

Open **<http://localhost:3000>**. The first visit to each route compiles it (seconds to a minute on a cold Turbopack cache).

Health checks without a browser:

```bash
curl http://localhost:8000/health                 # {"status":"ok"}
curl http://localhost:8000/agents                 # agent roster + model
curl http://localhost:3000/api/copilotkit/info    # shared runtime: agents it advertises
curl http://localhost:3000/api/copilotkit-threads/info   # mode "intelligence" when the key is set
```

---

## 7. What to expect — walkthrough per section

Generated from `frontend/src/lib/nav-config.ts` (summary, status), each route's own `TryIt` block (success/failure) and `autorecorder/config/pages/*` (the prompt the recorder types). Every demo is at `<route>/demo-chat`; the route itself is the notes page with source, discrepancies and the live-doc link.

### Getting Started

#### `/quickstart` — Quickstart · ✅ Working

- **Demonstrates:** The doc's Express + ClaudeAgentAdapter server on :8000, the runtime route registering it as `default`, the root provider, and the doc's `<main><CopilotSidebar /></main>` page.
- **Open:** `/quickstart/demo-chat`
- **Try:** type `Tell me in one sentence what this app can do.`
- **Success:** Open the demo; the `CopilotSidebar` is already open on the right (its `defaultOpen` defaults to `true`). Send the prompt — a one-sentence Claude reply streams in token by token. That reply came from `POST http://localhost:8000/`, the doc's own server.
- **Failure:** No launcher (provider/styles missing), the message hangs with no reply (runtime cannot reach `AGENT_URL` — check the connection panel below), or an authentication error bubble (`ANTHROPIC_API_KEY` not visible to the backend process).

#### `/build-with-agents` — Build with agents · ✅ Working

- **Demonstrates:** The CopilotKit MCP docs server (https://mcp.copilotkit.ai/mcp) wired into a Claude Agent SDK agent as an mcpServers entry, answering the page's own search-docs acceptance prompt. Skills install checked from the CLI.
- **Open:** `/build-with-agents/demo-chat`
- **Try:** type `Use CopilotKit's search-docs tool to find documentation for useFrontendTool.`
- **Success:** A violet CopilotKit MCP · search-docs card appears with the query, flips to "returned" with a character count, and the reply summarises the `useFrontendTool` docs (pages like `reference/hooks/useFrontendTool`).
- **Failure:** No card and an answer from memory (the MCP server never connected or the tool was not allowed), or a permission-denied tool error (missing `allowedTools` entry under `permissionMode: "dontAsk"`).

### Chat · Prebuilt Components

#### `/prebuilt-components/chat` — CopilotChat · ✅ Working

- **Demonstrates:** Inline `<CopilotChat agentId="agentic_chat">` under its own `<CopilotKit>`, with the showcase's starter suggestions.
- **Open:** `/prebuilt-components/chat/demo-chat`
- **Try:** type `Write a short sonnet about AI.`
- **Success:** The chat fills the centre column with three suggestion pills (Write a sonnet / Tell me a joke / Is 17 prime?). Sending a message streams a reply from the `agentic_chat` agent; the pills stay available afterwards (`available: "always"`).

#### `/prebuilt-components/sidebar` — CopilotSidebar · ✅ Working

- **Demonstrates:** `<CopilotSidebar agentId="prebuilt-sidebar" defaultOpen>` docked beside the showcase's MainContent, pushing it aside when open.
- **Open:** `/prebuilt-components/sidebar/demo-chat`
- **Try:** type `Give me a fun fact.`
- **Success:** The sidebar is open on load (`defaultOpen`) with pills Say hi / Fun fact / Is 17 prime?. Send the prompt — a reply streams. Close it with the header ✕: the "Sidebar demo" content re-centres to full width. Reopen it from the launcher — the conversation is still there.

#### `/prebuilt-components/popup` — CopilotPopup · ✅ Working

- **Demonstrates:** `<CopilotPopup agentId="prebuilt-popup" defaultOpen>` with a custom input placeholder, floating over the page.
- **Open:** `/prebuilt-components/popup/demo-chat`
- **Try:** type `Write me a quick limerick.`
- **Success:** The popup is open on load (`defaultOpen`) with the placeholder "Ask the popup anything..." and pills Say hi / Limerick / Is 17 prime?. Send the prompt — a reply streams. Close it — the "Popup demo" page underneath never moved; the bubble reopens the same conversation.

#### `/prebuilt-components/chat-controls` — Open, close, and feedback · ⚠️ Partial

- **Demonstrates:** Controlled open/onOpenChange sidebar, setModalOpen from useCopilotChatConfiguration outside a popup, and onThumbsUp/onThumbsDown on the assistant-message slot.
- **Open:** `/prebuilt-components/chat-controls/demo-chat`
- **Try:** type `Say something worth rating.`
- **Success:** Tab 1: “Ask the assistant” opens the sidebar and `chatOpen` flips to `true`; closing it from its own ✕ sets it back to `false`. Send the prompt in the sidebar, hover the reply, click 👍 — a `feedback · up · <message id>` row appears in the analytics log (👎 gives `down`). Tab 2: “Close chat” / “Ask the assistant” (outside the popup) close and open it through `setModalOpen`; the toggle label follows `isModalOpen`, and the popup's own ✕ flips the label back. Probe: per the doc it should read “nothing”. Observed: “a button” — see discrepancies.
- **Status note:** Working: controlled open/onOpenChange (chatOpen true/false both ways), thumbs up/down reach the handlers with message.id, setModalOpen/isModalOpen open/close/toggle the popup from outside. Not as documented: OpenChatButton renders a button even with no chat-config provider (CopilotKit itself provides one, so the null guard never fires), and `<CopilotPopup defaultOpen={false}>` inside `<CopilotChatConfigurationProvider isModalDefaultOpen={false}>` mounts open.

### Chat · Custom Look and Feel

#### `/custom-look-and-feel/css` — CSS Customization · ✅ Working

- **Demonstrates:** Re-tints the v2 chat with the shadcn tokens on [data-copilotkit], restyles the user bubble through .copilotKit* classes, and swaps copy with labels.
- **Open:** `/custom-look-and-feel/css/demo-chat`
- **Try:** type `Hello there`
- **What was verified:** Verified in the browser: --primary #c44a1f and --radius 0 on [data-copilotkit], a mono user bubble with a copper 2px left rule and a → marker, .copilotKitMessages padded 32px in the serif stack, and the custom placeholder. The --halcyon-* palette the token block reads is not published on the page, so the harness defines it.

#### `/custom-look-and-feel/slots` — Slots (Subcomponents) · ✅ Working

- **Demonstrates:** Overrides chat sub-components at all three levels — class strings, prop objects and whole components — including nested assistant-message slots.
- **Open:** `/custom-look-and-feel/slots/demo-chat`
- **Try:** type `Say hi in five words.`
- **What was verified:** All six variants verified in the browser. The page's props-override sample fails tsc: '"data-testid"' does not exist in the messageView slot type (TS2353). It is kept behind @ts-expect-error, and the attribute IS applied at runtime.

#### `/custom-look-and-feel/markdown` — Markdown Rendering · ✅ Working

- **Demonstrates:** The assistantMessage.markdownRenderer slot: a Streamdown components map for single tags, a class string for the block, and a full renderer swap.
- **Open:** `/custom-look-and-feel/markdown/demo-chat`
- **Try:** type `Reply with a "## Links" heading followed by one bullet linking to https://docs.copilotkit.ai, then a line that is exactly: Hi <reference-chip id="42">Doc 42</reference-chip>. Press <kbd>Ctrl</kbd>`
- **What was verified:** Verified: a.my-link keeps target=_blank rel=noopener noreferrer with no node attribute, h2.my-heading, `<reference-chip>` stripped to its text, `<kbd>` kept, the class string applied, and the PlainText swap shows raw markdown. The custom-tag key is rejected by tsc, as the page says.

#### `/custom-look-and-feel/headless-ui` — Headless UI · ✅ Working

- **Demonstrates:** Two chats with no CopilotKit chrome: a text-only one over useAgent + useCopilotKit, and a complete one that renders tool calls through useRenderToolCall.
- **Open:** `/custom-look-and-feel/headless-ui/demo-chat`
- **Try:** type `What's the weather in Tokyo?`
- **What was verified:** Verified: the simple chat replies, and in the complete chat the get_weather card renders inside AssistantBubble, reaches status complete, and is followed by a summary. The page imports react-markdown without saying to install it (the transitive 8.0.7 fails tsc on React 19; installing v10 fixes it), and splitContent's part.source fails against Attachment.source. Both are type-only. The weather tool and helpers are unpublished (harness).

#### `/custom-look-and-feel/reasoning-messages` — Reasoning Messages · ⚠️ Partial

- **Demonstrates:** Claude's thinking stream in the built-in reasoning card, then with custom header/content sub-slots, a fully custom block and render-prop children.
- **Open:** `/custom-look-and-feel/reasoning-messages/demo-chat`
- **Try:** type `A bat and a ball cost $1.10 total; the bat costs $1 more than the ball. How much is the ball?`
- **What was verified:** All four variants render Claude's reasoning (default card, 🧠/💡 sub-slot header with Show/Hide, ReasoningBlock, render-prop box) — but ONLY because the agents pass thinking {type:'adaptive', display:'summarized'}. Zero-config, adapter 0.0.6 emits REASONING_* events with no content (display defaults to omitted). Adaptive thinking also skips some turns. The doc's CustomHeader spreads elapsedSeconds onto `<button>` (a React unknown-prop warning).

### Chat · Input & Reasoning

#### `/multimodal-attachments` — Multimodal Attachments · ✅ Working

- **Demonstrates:** CopilotChat with attachments enabled: files become AG-UI content parts that the Claude adapter forwards as image/document blocks.
- **Open:** `/multimodal-attachments/demo-chat`
- **Try:** type `What colour and shape is in the attached image? Answer in one sentence.`
- **What was verified:** Verified: the PNG reaches the agent as [{type:text},{type:image,source:data,mimeType:image/png}], Claude answers 'a solid red square', and a .txt file fires onUploadFailed [invalid-type]. The page's onError sample fails tsc (the event is a union with the div's DOM onError).

#### `/voice` — Voice · ✅ Working

- **Demonstrates:** A second runtime with an OpenAI TranscriptionService, so /info advertises transcription and the composer grows a mic button; plus the doc's sample-audio button.
- **Open:** `/voice/demo-chat`
- **Try:** type `What is the weather in Tokyo?`
- **What was verified:** Verified: /info has audioFileTranscriptionEnabled:true, the mic button renders, the sample button fills the composer and the reply streams, and a mic recording (Chromium fake device playing a TTS WAV) is transcribed by Whisper into the composer. createClaudeHttpAgent is unpublished (local stand-in). Runtime bug: a too-short clip is reported as audio_too_long.

#### `/generative-ui/reasoning` — Reasoning · ⚠️ Partial

- **Demonstrates:** Replaces the whole reasoning card with the doc's ReasoningBlock through messageView.reasoningMessage, next to the zero-config default card.
- **Open:** `/generative-ui/reasoning/demo-chat`
- **Try:** type `A bat and a ball cost $1.10 total; the bat costs $1 more than the ball. How much is the ball?`
- **What was verified:** Verified: ReasoningBlock shows 'Thinking…' with the streaming text, then 'Agent reasoning'. The default tab shows the built-in 'Thought for a few seconds' card. Needs the harness thinking display option, same as Reasoning Messages.

### Threads

#### `/prebuilt-components/copilot-threads-drawer` — Threads Drawer · ⚠️ Partial · 💎 Intelligence

- **Demonstrates:** CopilotThreadsDrawer + CopilotChat under one CopilotChatConfigurationProvider on an Intelligence runtime: list, switch (history replays), new, archive, delete.
- **Open:** `/prebuilt-components/copilot-threads-drawer/demo-chat`
- **Try:** type `My codeword is PELICAN. Reply only OK.`
- **What was verified:** No COPILOTKIT_LICENSE_TOKEN: the drawer is NOT locked (/info: licenseStatus "unknown", runtimeEntitlements "unavailable") — list, live new row after a run, row select → history replay (same tab and on a fresh page load), the doc's own New conversation button, row menu Archive, and the Active/All filter all worked. Not verified: Delete via the row menu (deleteThread itself verified on /intelligence/threads-explained); INTERMITTENT: after a page reload, selecting a freshly created thread sometimes renders an empty chat although the Intelligence socket delivers the replay (connected → ag_ui_events → replay_complete, then the client sends phx_leave twice) — seen on this route and /headless-threads, about half of attempts.

#### `/headless-threads` — Headless Threads · ⚠️ Partial · 💎 Intelligence

- **Demonstrates:** A hand-built thread list over useThreads (rename, archive, delete, pagination) feeding `<CopilotChat threadId>`, plus the thread-scoped useAgent shape.
- **Open:** `/headless-threads/demo-chat`
- **Try:** type `My codeword is HERON. Reply only OK.`
- **What was verified:** useThreads list, live new row (realtime to a 2nd tab 1 of 2 runs), Rename (synced to 2nd tab 2/2), Archive, and threadId handoff with history replay work (replay verified on a fresh page). INTERMITTENT: after reload, selecting a just-created thread rendered an empty chat in 2 of 3 runs even with the pinned agent off; the WS replay arrived, then phx_leave x2. A follow-up message in that state runs with no history, and Intelligence's later replay holds only that run. Also: with the doc's thread-scoped useAgent({ agentId: chat-`<id>`, runtimeAgentId, threadId }) mounted for the selected thread, the chat rendered empty (1/1, same WS pattern) where the same click without it rendered the history — so the demo keeps it behind a checkbox (off). Its list call goes out as /threads?agentId=chat-`<id>`.

### Frontend Tools

#### `/frontend-tools` — Frontend tools · ✅ Working

- **Demonstrates:** useFrontendTool change_background runs in the browser and repaints the page; useFrontendTools registers one open_`<report>` tool per item in state.
- **Open:** `/frontend-tools/demo-chat`
- **Try:** type `Change the background to a blue gradient.`

### Generative UI · Controlled

#### `/generative-ui/tool-based` — Components as Tools · ✅ Working

- **Demonstrates:** useComponent registers a Recharts bar chart as a frontend tool; rendered in CopilotChat and in a headless list via CopilotChatToolCallsView.
- **Open:** `/generative-ui/tool-based/demo-chat`
- **Try:** type `Show me a bar chart of quarterly sales: Q1 120, Q2 150, Q3 90, Q4 200`

#### `/generative-ui/tool-rendering` — Tool Call Rendering · ✅ Working

- **Demonstrates:** Backend tools via the doc bridge; built-in card, custom catch-all, per-tool WeatherCard/FlightListCard, group:true, group slot and every toolCallDisplay mode.
- **Open:** `/generative-ui/tool-rendering/demo-chat`
- **Try:** type `What's the weather in San Francisco?`
- **What was verified:** Works as published once harness pieces the doc omits are added (executeTool, search_flights/get_stock_price/roll_d20 backends, shadcn Card/Badge, MyToolRow, ToolTimeline). Tool name arrives as get_weather (adapter strips mcp__copilotkit__), so the named renderer matches.

#### `/generative-ui/state-rendering` — State Rendering · ⚠️ Partial

- **Demonstrates:** Backend set_notes writes notes into agent state; STATE_SNAPSHOT re-renders a side panel and an in-chat messageView.children block.
- **Open:** `/generative-ui/state-rendering/demo-chat`
- **Try:** type `Remember that I like hiking and that my favourite colour is green.`
- **What was verified:** set_notes -> STATE_SNAPSHOT -> agent.state.notes renders (panel + messageView.children). But the doc's frontend samples read agent 'shared-state-streaming' / key `document` (and `state.searches`), which the page's own set_notes backend never writes, so the doc's 'write a short poem' check cannot pass; runAgenticLoop is never defined.

### Generative UI · Declarative

#### `/generative-ui/components` — Components and surfaces · ⚠️ Partial

- **Demonstrates:** Standard catalog on the provider (generativeUI={{ ui: standardUI }}); the runtime injects render_ui. Two sections: the doc's TanStack BuiltInAgent (OpenAI) and the Claude agent (step 3 only).
- **Open:** `/generative-ui/components/demo-chat`
- **Try:** type `Compare the Starter, Team, and Enterprise plans in a table`
- **What was verified:** Doc's TanStack BuiltInAgent (step 2) is broken as published: TS2345 'threadId' missing on chat() and every run fails with 'Error: chat() needs a threadId. Pass a non-empty string…' (no reply). Step 3 with the Claude agent works: standardUI table surface ([data-generative-ui-root]) rendered via injected render_ui. In-place follow-up edit not confirmed.

#### `/generative-ui/a2ui` — A2UI · ⚠️ Partial

- **Demonstrates:** A2UI v0.9: catalog on the provider (createCatalog) vs runtime a2ui.injectA2UITool with the basic catalog, plus the .a2ui-surface color variables and .dark mode.
- **Open:** `/generative-ui/a2ui/demo-chat`
- **Try:** type `Show me a sales dashboard: three KPI metrics, revenue by region as a pie chart, and a table of the top 4 reps vs quota`
- **What was verified:** Both setups work in the browser: A (catalog on provider, no runtime a2ui) drew Metric/PieChart/DataTable surfaces; B (runtime injectA2UITool, no catalog) drew a basic-catalog Card. Not implementable: the Python a2ui.* helpers and the 'opt out' getA2UITools() path (TS export exists only in @ag-ui/langgraph).

#### `/generative-ui/json-render` — JSON Render · ✅ Working

- **Demonstrates:** Agent answers with one { root, elements } spec; a custom assistantMessage slot renders it through a @json-render/react registry (MetricCard, BarChart, PieChart).
- **Open:** `/generative-ui/json-render/demo-chat`
- **Try:** type `Show me the sales dashboard with metrics and a revenue chart`

#### `/generative-ui/hashbrown` — Hashbrown · ✅ Working

- **Demonstrates:** Agent streams a { ui: [...] } envelope; @hashbrownai/react's useJsonParser + useUiKit render each finished component progressively.
- **Open:** `/generative-ui/hashbrown/demo-chat`
- **Try:** type `Show me a Q4 sales dashboard. Include a total-revenue metric card, a pie chart of revenue by segment, and a bar chart of monthly revenue.`

### Generative UI · Open-ended

#### `/generative-ui/mcp-apps` — MCP Apps · ⚠️ Partial

- **Demonstrates:** Own runtime with mcpApps.servers = public Excalidraw MCP app; the built-in MCPAppsActivityRenderer mounts the widget iframe in a plain CopilotChat.
- **Open:** `/generative-ui/mcp-apps/demo-chat`
- **Try:** type `Draw a simple flowchart with Excalidraw: Start → Process → End`
- **What was verified:** Doc's fallback URL https://mcp.excalidraw.com returns 308 -> MCP client (redirect:'error') fails 'unexpected redirect', middleware drops the server silently, agent gets no Excalidraw tool. With MCP_SERVER_URL=https://mcp.excalidraw.com/mcp (route default, harness) Claude calls create_view and the Excalidraw widget renders the flowchart.

#### `/generative-ui/open-generative-ui` — Open Generative UI · ✅ Working

- **Demonstrates:** Own runtime with openGenerativeUI; generateSandboxedUi streams agent-written HTML/CSS/JS into a sandboxed iframe; second tab adds host sandbox functions.
- **Open:** `/generative-ui/open-generative-ui/demo-chat`
- **Try:** type `Build me a simple greeting card`
- **What was verified:** Greeting card streams into a sandboxed iframe; sandbox-function bridge reaches the host (evaluateExpression logged). Observed the generated UI call evaluateExpression("76") with a bare string, so the doc handler returned 'Unsupported characters'. Advanced page.tsx code block on the doc is malformed (unclosed JSX fused with sandbox-functions.ts).

### Interactivity · Shared State

#### `/shared-state` — Shared State · ✅ Working

- **Demonstrates:** Two-way state: the UI writes preferences with agent.setState, the agent writes notes with a set_notes backend tool through the doc's runWithClaudeAgentSdk bridge (STATE_SNAPSHOT after the tool result).
- **Open:** `/shared-state/demo-chat`
- **Try:** type `Remember that I love hiking and that my favourite colour is green.`

#### `/shared-state/rendering-in-app` — Render agent state in your app · ✅ Working

- **Demonstrates:** The doc's `<Canvas>` renders agent.state in the main view next to a CopilotSidebar, both on the Quickstart default agent; the agent edits the list via the adapter's built-in ag_ui_update_state tool, the UI via toggleItem.
- **Open:** `/shared-state/rendering-in-app/demo-chat`
- **Try:** type `Add a task called "Write the launch post".`

#### `/shared-state/streaming` — State Streaming · ⚠️ Partial

- **Demonstrates:** write_document's `document` argument is copied into state token by token by the doc's emitStreamingDocumentState; the document view grows live while the LIVE badge follows agent.isRunning.
- **Open:** `/shared-state/streaming/demo-chat`
- **Try:** type `Write a short poem about the sea, about 12 lines.`
- **What was verified:** Streaming works end to end, but only through harness glue: the doc's emitStreamingDocumentState consumes raw Anthropic stream events from an unpublished direct Messages-API loop; the doc bridge (ClaudeAgentAdapter) never exposes raw events, so a 2-case tap re-shapes AG-UI TOOL_CALL_START/ARGS into that shape.

#### `/shared-state/agent-readonly` — Agent Read-Only Context · ✅ Working

- **Demonstrates:** Three useAgentContext entries (name, timezone, recent activity) reach Claude's system prompt on every run; the agent reads them, never writes them.
- **Open:** `/shared-state/agent-readonly/demo-chat`
- **Try:** type `What is my name? Answer with just the name.`

### Interactivity · Human-in-the-loop

#### `/human-in-the-loop` — HITL Overview · ✅ Working

- **Demonstrates:** useHumanInTheLoop registers book_call; Claude calls it, the adapter halts, the TimePickerCard renders in chat and respond() resumes the same Claude session with the chosen slot.
- **Open:** `/human-in-the-loop/demo-chat`
- **Try:** type `Please book an intro call with the sales team to discuss pricing.`

#### `/human-in-the-loop/useInterrupt` — Pausing the Agent for Input · ❌ Broken

- **Demonstrates:** The doc's gen-ui-interrupt useInterrupt renderer, against Claude (never fires) and against an LLM-free harness probe that emits on_interrupt (fires and resumes).
- **Open:** `/human-in-the-loop/useInterrupt/demo-chat`
- **Try:** type `Book an intro call with the sales team to discuss pricing.`
- **What was verified:** No picker ever appears against Claude (waited 90s; Claude replies that 'the scheduling tool (schedule_meeting) isn't available'): @ag-ui/claude-agent-sdk 0.0.6 never emits an on_interrupt CUSTOM event or a RUN_FINISHED interrupt outcome, the doc sample registers no tool, and the backend snippet is missing ('backend-tool-call' region). The page's prose says useHumanInTheLoop is used instead, contradicting its own code. The same component works against the harness probe (/human-in-the-loop/useInterrupt/probe).

#### `/human-in-the-loop/headless` — Headless Interrupts · ⚠️ Partial

- **Demonstrates:** A Promise-returning useFrontendTool (schedule_meeting) with render: () => null; the picker lives in an app surface outside the chat and resolving it resumes the agent.
- **Open:** `/human-in-the-loop/headless/demo-chat`
- **Try:** type `Book an intro call with the sales team to discuss pricing.`
- **What was verified:** The page publishes no code for this framework (region 'headless-promise-primitives' missing); the working demo is reconstructed from its prose. The showcase file behind the Code tab waits for an on_interrupt event the Claude adapter never emits.

#### `/human-in-the-loop/governed-actions` — Governed Action Approval UI · ⚠️ Partial

- **Demonstrates:** A GovernedAction envelope rendered by the doc's GovernedActionCard: tool-call approval via useHumanInTheLoop on Claude, inline useInterrupt approval on a harness probe.
- **Open:** `/human-in-the-loop/governed-actions/demo-chat`
- **Try:** type `Send an email to alice@example.com with the subject 'Q4 numbers' saying the report is attached.`
- **What was verified:** The useHumanInTheLoop pattern works on Claude. The inline useInterrupt pattern cannot fire (adapter never interrupts) and its sample fails tsc (render returns null; 1.89 types it as ReactElement) — it only works against the harness probe.

#### `/webmcp` — WebMCP · ⚠️ Partial

- **Demonstrates:** useFrontendTool({ webmcp }) mirrors searchOrders onto document.modelContext; the same handler answers a WebMCP call and the chat agent.
- **Open:** `/webmcp/demo-chat`
- **Try:** type `Which of my orders are still open?`
- **What was verified:** Registration, schema, annotations and execute() verified against a harness test double of document.modelContext; native WebMCP (Chrome 149+ origin trial/flag) was not available, so no real browser agent was exercised.

### Agent Capabilities

#### `/multi-agent/subagents` — Sub-agents · ✅ Working

- **Demonstrates:** A supervisor delegates to research / writing / critique sub-agents (backend tools on the doc bridge, one Messages-API call each); delegations stream into state and the DelegationLog renders them live.
- **Open:** `/multi-agent/subagents/demo-chat`
- **Try:** type `Write a short paragraph about why solar energy is growing.`

### Intelligence · Get started

#### `/intelligence/overview` — Overview · 📖 Reference · 💎 Intelligence

- **Demonstrates:** Map of what Intelligence adds (streams, memory, learning, channels, analytics) and where each one is tested in this harness.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Landing page with feature cards only; nothing to run. Each feature is exercised on its own route.

#### `/intelligence/quickstart` — Quickstart · ✅ Working · 💎 Intelligence

- **Demonstrates:** Runtime with CopilotKitIntelligence + identifyUser, multi-route provider; /info reports mode "intelligence" and a message creates a cloud Thread.
- **Open:** `/intelligence/quickstart/demo-chat`
- **Try:** type `Hello — what can you do?`
- **Success:** The strip above the chat reads `mode: intelligence` with agents `intelligence-agent, intelligence-skills`. The reply streams. In the Inspector (kite icon) Home shows Intelligence connected and Rich Threads lists the new thread with your message.
- **Failure:** `mode: sse` means `intelligence` was not passed. An auth error on the first request means the key is empty or from another project. A chat reply alone proves nothing: an SSE runtime replies too.

#### `/intelligence/intelligence-platform` — Architecture · 📖 Reference · 💎 Intelligence

- **Demonstrates:** Frontend / runtime / Intelligence layers, project boundaries, realtime sync and the cloud vs self-hosted contract.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Architecture explainer; no code samples. The runtime it describes is the one the Quickstart demo runs.

#### `/intelligence/plans` — Plans · 📖 Reference · 💎 Intelligence

- **Demonstrates:** Developer / Pro / Team / Enterprise and which Intelligence features each includes, compared with the entitlement this project's runtime reports.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Pricing page; nothing to run. Requires a CopilotKit account to change plans.

### Intelligence · AG-UI Streams

#### `/AG-UI-Streams` — Overview · ✅ Working · 💎 Intelligence

- **Demonstrates:** The overview's 'verify your first thread' check: drawer + chat on a stable threadId; reload the page and the recorded history replays.
- **Open:** `/AG-UI-Streams/demo-chat`
- **Try:** type `Remember the number 4471. Reply only OK.`
- **What was verified:** Verified: run → browser reload → same ?thread= id → both messages replayed from Intelligence. Late in testing, new runs on /api/copilotkit-threads intermittently failed with 502 {"error":"Failed to start runner","message":"Timed out joining channel"} / "Runner connection dropped" (Intelligence realtime under load from parallel workers); retry when idle.

#### `/intelligence/bring-your-own-thread-system` — Bring your own thread system · ⚠️ Partial · 💎 Intelligence

- **Demonstrates:** A mock native store's ids reused as CopilotChat threadIds; a live check shows the Intelligence record appears only after the first run.
- **Open:** `/intelligence/bring-your-own-thread-system/demo-chat`
- **Try:** type `My order number is 88123. Reply only OK.`
- **What was verified:** Verified: native id reused as threadId; no Intelligence record on open (checked 8s); after the first run + reload the record exists (named from the message) and the history replays for the same id. Not verified: the record appearing live in the useThreads list without a reload (did not arrive within 180s in our run while the server was heavily loaded).

#### `/intelligence/server-side-runs` — Server-side runs · ✅ Working · 💎 Intelligence

- **Demonstrates:** runAgentInThread from Next server actions (no browser attached); the stored run replays when the thread is opened. Also history fn, abort, busy thread.
- **Open:** `/intelligence/server-side-runs/demo-chat`
- **Try:** type `Server run → new thread`

#### `/threads-import` — Add to Existing Threads · 📖 Reference · 💎 Intelligence

- **Demonstrates:** Historical import into Intelligence — supported only for ADK, LangGraph, Mastra and Strands sources; summarised as reference.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** No Claude Agent SDK import source or importer exists on the page; live recording without import is covered by /intelligence/bring-your-own-thread-system.

#### `/threads-lifecycle` — Thread & History Lifecycle · ⚠️ Partial · 💎 Intelligence

- **Demonstrates:** setActiveThreadId({ explicit }) vs startNewThread on a non-prop-controlled chat, agent.messages hydration readout, up-front and submit-time thread minting.
- **Open:** `/threads-lifecycle/demo-chat`
- **Try:** type `Remember: my pet is a tortoise. Reply only OK.`
- **What was verified:** Mint, run, explicit replay (setActiveThreadId explicit:true → history + agent.messages=2), startNewThread and up-front minting all work. Two doc claims fail: setActiveThreadId(id, { explicit: false }) leaves the already-shown history on screen (no welcome screen); the submit-time sample's agent.threadId = id is reverted to the chat configuration's id while `<CopilotChat>` is mounted, so the run is recorded under the configuration thread, not the minted one.

#### `/intelligence/threads-explained` — Streams & Framework Threads · ✅ Working · 💎 Intelligence

- **Demonstrates:** Auto-naming, archive vs delete with includeArchived / unarchiveThread, and mutation promises, on the live Intelligence thread list.
- **Open:** `/intelligence/threads-explained/demo-chat`
- **Try:** type `Please give me three short tips for writing better unit tests today`

### Intelligence · Automatic Learning

#### `/learning` — Overview · ⚠️ Partial · 💎 Intelligence

- **Demonstrates:** getLearningContainerId routes this agent's Threads into a Learning Space; the server-side experimental Learning API lists the Space, runs and Skill candidates.
- **Open:** `/learning/demo-chat`
- **Try:** type `Review this expense: $420 team dinner, no receipt attached. Approve or reject?`
- **Success:** The pane shows `harness-learning — Harness learning` with its run and candidate lists. The chat run succeeds, which shows the runtime accepted the container id when it created and locked the Thread. Start manual run now returns an admitted run id, or a Learning error code.
- **Failure:** A 500 on the chat run means the container id failed validation. A `learning-error` in the pane means the project key cannot use the Learning management API.
- **Status note:** Thread assignment works: cloud threads from intelligence-agent carry learningContainerId "harness-learning". The experimental management API lists the Space (0 runs, 0 candidates). Not exercised: the analysis itself (needs ~15 eligible threads or a manual run) and Skill review. The Space was created via an undocumented POST /api/v1/learning/containers, because the doc's CLI/dashboard paths need interactive login.

#### `/intelligence/learned-skills` — Skill delivery · ⚠️ Partial · 💎 Intelligence

- **Demonstrates:** BuiltInAgent with learnedSkills on the harness Learning Space: published Skills would appear as a catalog plus copilotkit_load_skill / copilotkit_read_skill_file.
- **Open:** `/intelligence/learned-skills/demo-chat`
- **Try:** type `Which skills do you have available? Load one if you can.`
- **Success:** With a published Skill: a `copilotkit_load_skill` tool card that returns the Skill's `SKILL.md`. With an empty Space, as here: a normal reply with no skill tools. A delivery denial or a missing Space fails the run.
- **Failure:** A run error that names delivery or entitlement means the Space has Skill delivery turned off, or the key cannot read it.
- **Status note:** The BuiltInAgent with learnedSkills runs and replies. The Space's snapshot is empty (manifest revision "0", skills: []), so copilotkit_load_skill / copilotkit_read_skill_file are never offered and delivery of a real Skill is unproven. The first run under dev-server load failed with "The learned-skills request timed out." (5 s default requestTimeoutMs). No Claude Agent SDK adapter exists, so this runs on BuiltInAgent (AI SDK), not the Claude server.

#### `/intelligence/memories` — User Memories · ⚠️ Partial · 💎 Intelligence

- **Demonstrates:** memory.access policy on the runtime; the agent saves a memory through save_memory and the doc's useMemories() list shows it live.
- **Open:** `/intelligence/memories/demo-chat`
- **Try:** type `Remember that I prefer concise status updates.`
- **Success:** As documented: the agent calls `save_memory` and a new row appears under Your memories without a reload. Observed on this project: the run gets no memory tools, only `copilotkit_knowledge_base_shell`, so the agent just acknowledges and nothing is saved. The browser half does work: realtime shows `connected`, a memory saved with the harness Save box (or over REST) appears within about 2.5 s, and Forget removes it.
- **Failure:** &ldquo;Memory is not available for this runtime&rdquo; means the routes 404 (no `memory` config). The agent replying &ldquo;I can't remember things&rdquo; means no memory tools reached the run. Forget returning 403 means the client grant is read-only.
- **Status note:** Browser half works: useMemories() snapshot, realtime delta in about 2.5 s after a save, removeMemory (Forget). Agent half does not: with memory.access granting read-write, the run's Intelligence MCP lists only copilotkit_knowledge_base_shell, so save_memory/recall_memory/forget_memory never reach the agent and "Remember that..." saves nothing. /info reports runtimeEntitlements.features.memory: false for this Developer project.

### Intelligence · Trajectories

#### `/intelligence/trajectories` — Overview · 📖 Reference · 💎 Intelligence

- **Demonstrates:** What a Trajectory is and how it feeds Automatic Learning; the guides it links are tested on the next routes.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Overview only. Trajectories are early access (enabled per project by CopilotKit engineers).

#### `/intelligence/trajectories-quickstart` — Quickstart · ⚠️ Partial · 💎 Intelligence

- **Demonstrates:** The quickstart's `learning` provider prop, pointed at cloud Intelligence (the CLI local stack is macOS-only).
- **Open:** `/intelligence/trajectories-quickstart/demo-chat`
- **Try:** type `Hi! I just clicked a button and edited a field.`
- **Success:** `trajectoryId` shows a UUID within a few seconds of load, and the Trajectory appears in the project's Trajectories list with the click on its timeline.
- **Failure:** trajectoryId stays null and the console warns with a capture error code. See the reference page for each code.
- **Status note:** Only step 4 (the learning prop) can run, and it gets no Trajectory. Doc steps 1-3 (copilotkit local setup) need macOS + Docker Desktop, so the demo uses cloud Intelligence. Capture then fails: console "Trajectory capture did not start (TRAJECTORIES_ENTITLEMENT_UNAVAILABLE)", and trajectoryId stays null. Trajectories are early access per project. Chat still works.

#### `/intelligence/capture-interactions` — Capture interactions · ⚠️ Partial · 💎 Intelligence

- **Demonstrates:** Consent toggle, autoStart:false + startTrajectory(), emitTrajectoryEvent outcomes, data-copilotkit-action and onError, all on one provider.
- **Open:** `/intelligence/capture-interactions/demo-chat`
- **Try:** type `I just approved deal 41. Summarise what I did.`
- **Success:** `trajectoryId` turns from null to a UUID, approved ×1 appears, and finished replies show Good / Bad response thumbs. In manual mode the id stays null until you click Start capture. Unticking consent sets it back to null.
- **Failure:** A red last capture error code (for example `TRAJECTORIES_NOT_ENABLED`) means Intelligence refused capture for this project, and the trajectoryId stays null.
- **Status note:** Provider learning prop, onError and the doc's ApproveButton (approveDeal then emitTrajectoryEvent) all run, and onError receives TRAJECTORIES_ENTITLEMENT_UNAVAILABLE. No Trajectory starts (trajectoryId null), so no events are saved and no rating thumbs appear on replies. Trajectories are early access, enabled per project by CopilotKit.

#### `/intelligence/captured-data` — Captured data · 📖 Reference

- **Demonstrates:** Event fields, redaction limits and exclusion controls; the standalone-collector demo shows the real events these rules produce.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Reference tables. The exclusion controls (data-copilotkit-ignore, beforeSend, capture flags) are exercised on /intelligence/standalone-collector.

#### `/intelligence/trajectories-reference` — API reference · 📖 Reference

- **Demonstrates:** learning prop options, Core methods and capture error codes.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** API reference. Its options and methods are exercised on /intelligence/capture-interactions.

#### `/intelligence/standalone-collector` — Standalone collector · ✅ Working

- **Demonstrates:** @copilotkit/learning createCollector + httpSink posting batches to a local endpoint; the received batches are shown live.
- **Open:** `/intelligence/standalone-collector/demo-chat`
- **Try:** type `(no chat) click, type, export`
- **Success:** Within about 2 s the right pane fills with batches: a `page` event, `click` events labelled with the button text, an `input` event for Greeting (field name, not your text), and `report.exported` with `&#123;format:"csv",rows:120&#125;`. The Private note field (`data-copilotkit-ignore`) produces no input event. After `collector.stop()` no new events arrive.
- **Failure:** Zero batches means `start()` never ran or the sink URL 404s. If the sink's own POSTs show up as `network` events, `httpSink` did not add itself to `ignoreUrls`.

### Intelligence · Analytics & Channels

#### `/intelligence/analytics` — Product Analytics · 📖 Reference · 💎 Intelligence

- **Demonstrates:** Dashboard-only metrics computed from runs that reach Intelligence; this harness's runs feed it, but there is no API to read them back.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Dashboard view in the Intelligence web app; the doc says charts are not exported and gives no API. Not testable from this app.

#### `/intelligence/channels` — Channels · 📖 Reference · 💎 Intelligence

- **Demonstrates:** Slack / Teams delivery of the same agent through Intelligence; overview only, setup lives in the /slack guides.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Requires a Slack or Teams workspace plus managed channels (this project's entitlement: managed_channels.max_channels = 0). Not testable locally.

### Intelligence · Hosting

#### `/intelligence/managed-intelligence-platform` — Cloud-hosted · 📖 Reference · 💎 Intelligence

- **Demonstrates:** Sign in, project, API key: the cloud-hosted setup this harness's key came from.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Web-app walkthrough. The key it produces is what the Quickstart demo uses.

#### `/intelligence/self-hosting` — Self-hosted · 📖 Reference · 💎 Intelligence

- **Demonstrates:** Helm chart install on Kubernetes: dependencies, values and runtime endpoint settings.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Requires a Team Self-hosted / Enterprise license and a Kubernetes cluster. Not testable locally.

#### `/intelligence/self-hosting-ecs` — AWS ECS/Fargate · 📖 Reference · 💎 Intelligence

- **Demonstrates:** ECS/Fargate bundle install in your AWS account.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Requires a self-hosted license and an AWS account. Not testable locally.

#### `/intelligence/self-hosting-local` — Local evaluation · 📖 Reference · 💎 Intelligence

- **Demonstrates:** `copilotkit local setup` runs Intelligence in Docker on a Mac.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Not runnable here: the doc says the CLI supports macOS + Docker Desktop and does not run on Windows. This machine is Windows 11 (Docker 29.8 is installed, but that does not help).

### Backend · Runtime

#### `/backend/copilot-runtime` — Copilot Runtime · ✅ Working

- **Demonstrates:** The doc's minimal runtime route with its `default` BuiltInAgent, a `my_agent` HttpAgent to the Claude server, the `forwardHeaders` policy checked header by header, and agent-name routing via /info.
- **Open:** `/backend/copilot-runtime/demo-chat`
- **Try:** type `Reply with exactly: hello from default`

#### `/backend/runtime-endpoints` — Runtime HTTP endpoints · ⚠️ Partial

- **Demonstrates:** A raw HTTP console over every runtime route (multi-route on the shared runtime, single-route on its own), plus live provider/handler transport pairs.
- **Open:** `/backend/runtime-endpoints/demo-chat`
- **Try:** type `GET /info, POST /agent/default/run, GET /threads/:id/messages`
- **What was verified:** Every route answers as documented, but a provider with useSingleEndpoint omitted never connects to the doc's single-route mount (POST-only exact path): it stays 'connecting' instead of auto-detecting. {false} against single-route also hangs in 'connecting'.

#### `/backend/custom-agent` — Use any model router · ⚠️ Partial

- **Demonstrates:** Every BuiltInAgent factory-mode sample (AI SDK, TanStack AI, custom generator; tools, reasoning, context/state, forwardedProps) registered side by side on one runtime.
- **Open:** `/backend/custom-agent/demo-chat`
- **Try:** type `Highlight the city Lisbon using the highlightCity tool.`
- **What was verified:** AI SDK Quick Start / async factory / tools / reasoning / forwardedProps and both custom-generator samples work. Every TanStack AI sample fails: RUN_ERROR 'chat() needs a threadId. Pass a non-empty string…' (@tanstack/ai 1.7). AI SDK 'System Prompt, Context, and State' fails: 'AI_InvalidPromptError: System messages are not allowed in the prompt or messages fields'.

#### `/backend/custom-ag-ui-agent` — Write your own AG-UI agent · ✅ Working

- **Demonstrates:** The doc's EchoAgent and SupportAgent (with clone override) on the runtime, the same agent without clone to reproduce the documented failure, and a remote HttpAgent.
- **Open:** `/backend/custom-ag-ui-agent/demo-chat`
- **Try:** type `hello`

#### `/backend/agent-runner` — AgentRunner and persistence · ✅ Working

- **Demonstrates:** SqliteAgentRunner persisting a thread across reloads and runner instances, the doc's MyRunner subclass with onConcurrentRun: "supersede", and an out-of-process check of the in-memory limits.
- **Open:** `/backend/agent-runner/demo-chat`
- **Try:** type `Remember the word PINEAPPLE. Reply with exactly: noted`

#### `/backend/message-history` — Message history · ✅ Working

- **Demonstrates:** messageFilter on the provider, TrimHistoryMiddleware in the runtime and on a selfManagedAgents agent — each checked by a probe agent that reports how many messages it received.
- **Open:** `/backend/message-history/demo-chat`
- **Try:** type `first message`

#### `/backend/self-managed-agents` — Self-managed agents · ⚠️ Partial

- **Demonstrates:** selfManagedAgents and agents__unsafe_dev_only providers with no runtime, key-collision precedence, combination with runtimeUrl, and the doc's localhost:8000 URL verbatim.
- **Open:** `/backend/self-managed-agents/demo-chat`
- **Try:** type `Who are you? one short sentence.`
- **What was verified:** selfManagedAgents, agents__unsafe_dev_only and the key collision work (self-managed wins). The doc's dev sample verbatim (HttpAgent → http://localhost:8000) is blocked by CORS: the Quickstart agent server sends no Access-Control-Allow-Origin, so the browser run fails with 'Failed to fetch'.

#### `/backend/ag-ui` — Connect AG-UI agents · ✅ Working

- **Demonstrates:** The doc's useAgent AgentStatus and EventLog snippets on `research-agent`, beside a raw capture of every AG-UI event the run streams.
- **Open:** `/backend/ag-ui/demo-chat`
- **Try:** type `Research the topic: honeybees`

#### `/runtime-server-adapter` — Deploy to any runtime · ⚠️ Partial

- **Demonstrates:** The doc's Bun, Node HTTP, Express, Hono and Cloudflare Worker servers started as real processes on :4240–4252, plus the Next.js App Router routes — each driven by a chat.
- **Open:** `/runtime-server-adapter/demo-chat`
- **Try:** type `Reply with exactly: express ok`
- **What was verified:** All 12 Bun / Node HTTP / Express / Hono servers, the Cloudflare Worker module and the Next.js multi-route route start and answer chat (BuiltInAgent openai/gpt-6-luna), single-route servers auto-detected. The Next.js single-route sample does not connect with the doc's frontend: the transport probe's GET …/info gets Next's 405 (POST-only route) and the chat never becomes usable. Deno, Elysia, React Router and TanStack Start samples are not runnable here (packages / runtime not installed).

#### `/auth` — Authentication · ✅ Working

- **Demonstrates:** A Bearer JWT forwarded provider → runtime (onRequest verifies, identifyUser scopes threads, onBeforeHandler checks ownership) → agent, which reports the identity it received.
- **Open:** `/auth/demo-chat`
- **Try:** type `Who am I? Name and role.`

### Backend · Deployment

#### `/deploy/agentcore` — AWS AgentCore · ⚠️ Partial

- **Demonstrates:** The doc's runtime route, AgentCoreRunner and CopilotSidebar against a local stand-in for an AgentCore /invocations URL that enforces a Bearer token.
- **Open:** `/deploy/agentcore/demo-chat`
- **Try:** type `Reply with exactly: agentcore ok`
- **What was verified:** Not testable locally: a real AgentCore deployment (CLI templates, CDK, Cognito). The doc's 'I already have an agent' path works end to end against a local /invocations stand-in: CopilotSidebar replies, AgentCoreRunner returns an empty snapshot for a never-run thread, and an unset token reproduces the doc's 401 'Missing Authentication Token'. AgentCoreRunner does not type-check (TS2344 on of`<BaseEvent>`).

#### `/deploy/aws-lambda` — AWS Lambda · ⚠️ Partial

- **Demonstrates:** The doc's Lambda handlers (Function URL streaming, REST payload 1.0, serverless-http fallback) invoked locally through a Function-URL emulator.
- **Open:** `/deploy/aws-lambda/demo-chat`
- **Try:** type `Reply with exactly: lambda ok`
- **What was verified:** Not testable locally: AWS Function URL / API Gateway / CDK / SAM. The doc's handlers run under a local emulator: Function URL handler chat works and streams progressively (21 chunks over ~2 s), REST payload-1.0 handler chat works, serverless-http buffered handler returns one buffered body. Needs @types/aws-lambda (never mentioned) — shimmed.

#### `/deploy/langsmith` — LangSmith Platform · 📖 Reference

- **Demonstrates:** A LangGraph / Google ADK deployment page whose body is a single unresolved include — nothing to implement.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Doc body is only `<Content partial="integrations/langsmith/index.mdx" />` under a LangGraph/ADK title; no Claude Agent SDK content or code.

### Backend · Debugging

#### `/inspector` — Inspector · ✅ Working

- **Demonstrates:** The built-in Inspector overlay on the root provider, with a chat, a frontend tool and a context entry so its Agent, AG-UI Events, Frontend Tools and Context panes have content.
- **Open:** `/inspector/demo-chat`
- **Try:** type `Set the panel colour to lightgreen`

#### `/vs-code-extension` — VS Code Extension · ⚠️ Partial

- **Demonstrates:** Reference for the VS Code extension; its AG-UI Inspector's data source ({runtimeUrl}/cpk-debug-events) is exercised live against the shared runtime.
- **Open:** `/vs-code-extension/demo-chat`
- **Try:** type `Say hello in one sentence.`
- **What was verified:** The extension itself runs only inside VS Code (not testable here). Its AG-UI Inspector data source works: GET /api/copilotkit/cpk-debug-events streams every runtime event (RUN_STARTED … RUN_FINISHED seen live).

### Other · Contributing

#### `/contributing/code-contributions` — Code Contributions · 📖 Reference

- **Demonstrates:** How to contribute code to CopilotKit itself — reference only, nothing to run in this harness.
- **Open:** notes page only — no live surface (reference material or not runnable locally).

#### `/contributing/docs-contributions` — Documentation Contributions · 📖 Reference

- **Demonstrates:** How to contribute to the CopilotKit docs — reference only.
- **Open:** notes page only — no live surface (reference material or not runnable locally).

---

## 8. Testing checklist / current status

Generated from `nav-config.ts` — the same data `/status` renders live. **79 routes:** 34 working · 27 partial · 1 broken · 17 reference. 💎 = needs a CopilotKit Intelligence key / premium entitlement to fully exercise.

| Doc page | Route | Status | Notes |
|---|---|---|---|
| [Getting Started › Quickstart](https://docs.copilotkit.ai/claude-sdk-typescript/quickstart) | `/quickstart` | ✅ Working | Chat works end to end. Doc drift: the install command fails with ERESOLVE (unpinned @ag-ui/claude-agent-sdk → 0.0.9 needs claude-agent-sdk 0.3.306; 0.0.6 used), HttpAgent from the pinned @ag-ui/client 1.0.2 fails type-checking against runtime 1.89, and adapter 0.0.6 triggers [ag-ui][enforce] console warnings. |
| [Getting Started › Build with agents](https://docs.copilotkit.ai/claude-sdk-typescript/build-with-agents) | `/build-with-agents` | ✅ Working | Editor-specific setup tabs are not runnable here; the MCP server and `npx skills add` were exercised (skills install takes ~275 s on Windows and installs 9 skills, not the 2 the page describes). |
| [Chat · Prebuilt Components › CopilotChat](https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/chat) | `/prebuilt-components/chat` | ✅ Working | — |
| [Chat · Prebuilt Components › CopilotSidebar](https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/sidebar) | `/prebuilt-components/sidebar` | ✅ Working | — |
| [Chat · Prebuilt Components › CopilotPopup](https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/popup) | `/prebuilt-components/popup` | ✅ Working | — |
| [Chat · Prebuilt Components › Open, close, and feedback](https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/chat-controls) | `/prebuilt-components/chat-controls` | ⚠️ Partial | Working: controlled open/onOpenChange (chatOpen true/false both ways), thumbs up/down reach the handlers with message.id, setModalOpen/isModalOpen open/close/toggle the popup from outside. Not as documented: OpenChatButton renders a button even with no chat-config provider (CopilotKit itself provides one, so the null guard never fires), and `<CopilotPopup defaultOpen={false}>` inside `<CopilotChatConfigurationProvider isModalDefaultOpen={false}>` mounts open. |
| [Chat · Custom Look and Feel › CSS Customization](https://docs.copilotkit.ai/claude-sdk-typescript/custom-look-and-feel/css) | `/custom-look-and-feel/css` | ✅ Working | Verified in the browser: --primary #c44a1f and --radius 0 on [data-copilotkit], a mono user bubble with a copper 2px left rule and a → marker, .copilotKitMessages padded 32px in the serif stack, and the custom placeholder. The --halcyon-* palette the token block reads is not published on the page, so the harness defines it. |
| [Chat · Custom Look and Feel › Slots (Subcomponents)](https://docs.copilotkit.ai/claude-sdk-typescript/custom-look-and-feel/slots) | `/custom-look-and-feel/slots` | ✅ Working | All six variants verified in the browser. The page's props-override sample fails tsc: '"data-testid"' does not exist in the messageView slot type (TS2353). It is kept behind @ts-expect-error, and the attribute IS applied at runtime. |
| [Chat · Custom Look and Feel › Markdown Rendering](https://docs.copilotkit.ai/claude-sdk-typescript/custom-look-and-feel/markdown) | `/custom-look-and-feel/markdown` | ✅ Working | Verified: a.my-link keeps target=_blank rel=noopener noreferrer with no node attribute, h2.my-heading, `<reference-chip>` stripped to its text, `<kbd>` kept, the class string applied, and the PlainText swap shows raw markdown. The custom-tag key is rejected by tsc, as the page says. |
| [Chat · Custom Look and Feel › Headless UI](https://docs.copilotkit.ai/claude-sdk-typescript/custom-look-and-feel/headless-ui) | `/custom-look-and-feel/headless-ui` | ✅ Working | Verified: the simple chat replies, and in the complete chat the get_weather card renders inside AssistantBubble, reaches status complete, and is followed by a summary. The page imports react-markdown without saying to install it (the transitive 8.0.7 fails tsc on React 19; installing v10 fixes it), and splitContent's part.source fails against Attachment.source. Both are type-only. The weather tool and helpers are unpublished (harness). |
| [Chat · Custom Look and Feel › Reasoning Messages](https://docs.copilotkit.ai/claude-sdk-typescript/custom-look-and-feel/reasoning-messages) | `/custom-look-and-feel/reasoning-messages` | ⚠️ Partial | All four variants render Claude's reasoning (default card, 🧠/💡 sub-slot header with Show/Hide, ReasoningBlock, render-prop box) — but ONLY because the agents pass thinking {type:'adaptive', display:'summarized'}. Zero-config, adapter 0.0.6 emits REASONING_* events with no content (display defaults to omitted). Adaptive thinking also skips some turns. The doc's CustomHeader spreads elapsedSeconds onto `<button>` (a React unknown-prop warning). |
| [Chat · Input & Reasoning › Multimodal Attachments](https://docs.copilotkit.ai/claude-sdk-typescript/multimodal-attachments) | `/multimodal-attachments` | ✅ Working | Verified: the PNG reaches the agent as [{type:text},{type:image,source:data,mimeType:image/png}], Claude answers 'a solid red square', and a .txt file fires onUploadFailed [invalid-type]. The page's onError sample fails tsc (the event is a union with the div's DOM onError). |
| [Chat · Input & Reasoning › Voice](https://docs.copilotkit.ai/claude-sdk-typescript/voice) | `/voice` | ✅ Working | Verified: /info has audioFileTranscriptionEnabled:true, the mic button renders, the sample button fills the composer and the reply streams, and a mic recording (Chromium fake device playing a TTS WAV) is transcribed by Whisper into the composer. createClaudeHttpAgent is unpublished (local stand-in). Runtime bug: a too-short clip is reported as audio_too_long. |
| [Chat · Input & Reasoning › Reasoning](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/reasoning) | `/generative-ui/reasoning` | ⚠️ Partial | Verified: ReasoningBlock shows 'Thinking…' with the streaming text, then 'Agent reasoning'. The default tab shows the built-in 'Thought for a few seconds' card. Needs the harness thinking display option, same as Reasoning Messages. |
| [Threads › Threads Drawer](https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/copilot-threads-drawer) | `/prebuilt-components/copilot-threads-drawer` | ⚠️ Partial 💎 | No COPILOTKIT_LICENSE_TOKEN: the drawer is NOT locked (/info: licenseStatus "unknown", runtimeEntitlements "unavailable") — list, live new row after a run, row select → history replay (same tab and on a fresh page load), the doc's own New conversation button, row menu Archive, and the Active/All filter all worked. Not verified: Delete via the row menu (deleteThread itself verified on /intelligence/threads-explained); INTERMITTENT: after a page reload, selecting a freshly created thread sometimes renders an empty chat although the Intelligence socket delivers the replay (connected → ag_ui_events → replay_complete, then the client sends phx_leave twice) — seen on this route and /headless-threads, about half of attempts. |
| [Threads › Headless Threads](https://docs.copilotkit.ai/claude-sdk-typescript/headless-threads) | `/headless-threads` | ⚠️ Partial 💎 | useThreads list, live new row (realtime to a 2nd tab 1 of 2 runs), Rename (synced to 2nd tab 2/2), Archive, and threadId handoff with history replay work (replay verified on a fresh page). INTERMITTENT: after reload, selecting a just-created thread rendered an empty chat in 2 of 3 runs even with the pinned agent off; the WS replay arrived, then phx_leave x2. A follow-up message in that state runs with no history, and Intelligence's later replay holds only that run. Also: with the doc's thread-scoped useAgent({ agentId: chat-`<id>`, runtimeAgentId, threadId }) mounted for the selected thread, the chat rendered empty (1/1, same WS pattern) where the same click without it rendered the history — so the demo keeps it behind a checkbox (off). Its list call goes out as /threads?agentId=chat-`<id>`. |
| [Frontend Tools › Frontend tools](https://docs.copilotkit.ai/claude-sdk-typescript/frontend-tools) | `/frontend-tools` | ✅ Working | — |
| [Generative UI · Controlled › Components as Tools](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/tool-based) | `/generative-ui/tool-based` | ✅ Working | — |
| [Generative UI · Controlled › Tool Call Rendering](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/tool-rendering) | `/generative-ui/tool-rendering` | ✅ Working | Works as published once harness pieces the doc omits are added (executeTool, search_flights/get_stock_price/roll_d20 backends, shadcn Card/Badge, MyToolRow, ToolTimeline). Tool name arrives as get_weather (adapter strips mcp__copilotkit__), so the named renderer matches. |
| [Generative UI · Controlled › State Rendering](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/state-rendering) | `/generative-ui/state-rendering` | ⚠️ Partial | set_notes -> STATE_SNAPSHOT -> agent.state.notes renders (panel + messageView.children). But the doc's frontend samples read agent 'shared-state-streaming' / key `document` (and `state.searches`), which the page's own set_notes backend never writes, so the doc's 'write a short poem' check cannot pass; runAgenticLoop is never defined. |
| [Generative UI · Declarative › Components and surfaces](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/components) | `/generative-ui/components` | ⚠️ Partial | Doc's TanStack BuiltInAgent (step 2) is broken as published: TS2345 'threadId' missing on chat() and every run fails with 'Error: chat() needs a threadId. Pass a non-empty string…' (no reply). Step 3 with the Claude agent works: standardUI table surface ([data-generative-ui-root]) rendered via injected render_ui. In-place follow-up edit not confirmed. |
| [Generative UI · Declarative › A2UI](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui) | `/generative-ui/a2ui` | ⚠️ Partial | Both setups work in the browser: A (catalog on provider, no runtime a2ui) drew Metric/PieChart/DataTable surfaces; B (runtime injectA2UITool, no catalog) drew a basic-catalog Card. Not implementable: the Python a2ui.* helpers and the 'opt out' getA2UITools() path (TS export exists only in @ag-ui/langgraph). |
| [Generative UI · Declarative › JSON Render](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/json-render) | `/generative-ui/json-render` | ✅ Working | — |
| [Generative UI · Declarative › Hashbrown](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/hashbrown) | `/generative-ui/hashbrown` | ✅ Working | — |
| [Generative UI · Open-ended › MCP Apps](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/mcp-apps) | `/generative-ui/mcp-apps` | ⚠️ Partial | Doc's fallback URL https://mcp.excalidraw.com returns 308 -> MCP client (redirect:'error') fails 'unexpected redirect', middleware drops the server silently, agent gets no Excalidraw tool. With MCP_SERVER_URL=https://mcp.excalidraw.com/mcp (route default, harness) Claude calls create_view and the Excalidraw widget renders the flowchart. |
| [Generative UI · Open-ended › Open Generative UI](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/open-generative-ui) | `/generative-ui/open-generative-ui` | ✅ Working | Greeting card streams into a sandboxed iframe; sandbox-function bridge reaches the host (evaluateExpression logged). Observed the generated UI call evaluateExpression("76") with a bare string, so the doc handler returned 'Unsupported characters'. Advanced page.tsx code block on the doc is malformed (unclosed JSX fused with sandbox-functions.ts). |
| [Interactivity · Shared State › Shared State](https://docs.copilotkit.ai/claude-sdk-typescript/shared-state) | `/shared-state` | ✅ Working | — |
| [Interactivity · Shared State › Render agent state in your app](https://docs.copilotkit.ai/claude-sdk-typescript/shared-state/rendering-in-app) | `/shared-state/rendering-in-app` | ✅ Working | — |
| [Interactivity · Shared State › State Streaming](https://docs.copilotkit.ai/claude-sdk-typescript/shared-state/streaming) | `/shared-state/streaming` | ⚠️ Partial | Streaming works end to end, but only through harness glue: the doc's emitStreamingDocumentState consumes raw Anthropic stream events from an unpublished direct Messages-API loop; the doc bridge (ClaudeAgentAdapter) never exposes raw events, so a 2-case tap re-shapes AG-UI TOOL_CALL_START/ARGS into that shape. |
| [Interactivity · Shared State › Agent Read-Only Context](https://docs.copilotkit.ai/claude-sdk-typescript/shared-state/agent-readonly) | `/shared-state/agent-readonly` | ✅ Working | — |
| [Interactivity · Human-in-the-loop › HITL Overview](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop) | `/human-in-the-loop` | ✅ Working | — |
| [Interactivity · Human-in-the-loop › Pausing the Agent for Input](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop/useInterrupt) | `/human-in-the-loop/useInterrupt` | ❌ Broken | No picker ever appears against Claude (waited 90s; Claude replies that 'the scheduling tool (schedule_meeting) isn't available'): @ag-ui/claude-agent-sdk 0.0.6 never emits an on_interrupt CUSTOM event or a RUN_FINISHED interrupt outcome, the doc sample registers no tool, and the backend snippet is missing ('backend-tool-call' region). The page's prose says useHumanInTheLoop is used instead, contradicting its own code. The same component works against the harness probe (/human-in-the-loop/useInterrupt/probe). |
| [Interactivity · Human-in-the-loop › Headless Interrupts](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop/headless) | `/human-in-the-loop/headless` | ⚠️ Partial | The page publishes no code for this framework (region 'headless-promise-primitives' missing); the working demo is reconstructed from its prose. The showcase file behind the Code tab waits for an on_interrupt event the Claude adapter never emits. |
| [Interactivity · Human-in-the-loop › Governed Action Approval UI](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop/governed-actions) | `/human-in-the-loop/governed-actions` | ⚠️ Partial | The useHumanInTheLoop pattern works on Claude. The inline useInterrupt pattern cannot fire (adapter never interrupts) and its sample fails tsc (render returns null; 1.89 types it as ReactElement) — it only works against the harness probe. |
| [Interactivity · Human-in-the-loop › WebMCP](https://docs.copilotkit.ai/claude-sdk-typescript/webmcp) | `/webmcp` | ⚠️ Partial | Registration, schema, annotations and execute() verified against a harness test double of document.modelContext; native WebMCP (Chrome 149+ origin trial/flag) was not available, so no real browser agent was exercised. |
| [Agent Capabilities › Sub-agents](https://docs.copilotkit.ai/claude-sdk-typescript/multi-agent/subagents) | `/multi-agent/subagents` | ✅ Working | — |
| [Intelligence · Get started › Overview](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/overview) | `/intelligence/overview` | 📖 Reference 💎 | Landing page with feature cards only; nothing to run. Each feature is exercised on its own route. |
| [Intelligence · Get started › Quickstart](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/quickstart) | `/intelligence/quickstart` | ✅ Working 💎 | — |
| [Intelligence · Get started › Architecture](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/intelligence-platform) | `/intelligence/intelligence-platform` | 📖 Reference 💎 | Architecture explainer; no code samples. The runtime it describes is the one the Quickstart demo runs. |
| [Intelligence · Get started › Plans](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/plans) | `/intelligence/plans` | 📖 Reference 💎 | Pricing page; nothing to run. Requires a CopilotKit account to change plans. |
| [Intelligence · AG-UI Streams › Overview](https://docs.copilotkit.ai/claude-sdk-typescript/AG-UI-Streams) | `/AG-UI-Streams` | ✅ Working 💎 | Verified: run → browser reload → same ?thread= id → both messages replayed from Intelligence. Late in testing, new runs on /api/copilotkit-threads intermittently failed with 502 {"error":"Failed to start runner","message":"Timed out joining channel"} / "Runner connection dropped" (Intelligence realtime under load from parallel workers); retry when idle. |
| [Intelligence · AG-UI Streams › Bring your own thread system](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/bring-your-own-thread-system) | `/intelligence/bring-your-own-thread-system` | ⚠️ Partial 💎 | Verified: native id reused as threadId; no Intelligence record on open (checked 8s); after the first run + reload the record exists (named from the message) and the history replays for the same id. Not verified: the record appearing live in the useThreads list without a reload (did not arrive within 180s in our run while the server was heavily loaded). |
| [Intelligence · AG-UI Streams › Server-side runs](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/server-side-runs) | `/intelligence/server-side-runs` | ✅ Working 💎 | — |
| [Intelligence · AG-UI Streams › Add to Existing Threads](https://docs.copilotkit.ai/claude-sdk-typescript/threads-import) | `/threads-import` | 📖 Reference 💎 | No Claude Agent SDK import source or importer exists on the page; live recording without import is covered by /intelligence/bring-your-own-thread-system. |
| [Intelligence · AG-UI Streams › Thread & History Lifecycle](https://docs.copilotkit.ai/claude-sdk-typescript/threads-lifecycle) | `/threads-lifecycle` | ⚠️ Partial 💎 | Mint, run, explicit replay (setActiveThreadId explicit:true → history + agent.messages=2), startNewThread and up-front minting all work. Two doc claims fail: setActiveThreadId(id, { explicit: false }) leaves the already-shown history on screen (no welcome screen); the submit-time sample's agent.threadId = id is reverted to the chat configuration's id while `<CopilotChat>` is mounted, so the run is recorded under the configuration thread, not the minted one. |
| [Intelligence · AG-UI Streams › Streams & Framework Threads](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/threads-explained) | `/intelligence/threads-explained` | ✅ Working 💎 | — |
| [Intelligence · Automatic Learning › Overview](https://docs.copilotkit.ai/claude-sdk-typescript/learning) | `/learning` | ⚠️ Partial 💎 | Thread assignment works: cloud threads from intelligence-agent carry learningContainerId "harness-learning". The experimental management API lists the Space (0 runs, 0 candidates). Not exercised: the analysis itself (needs ~15 eligible threads or a manual run) and Skill review. The Space was created via an undocumented POST /api/v1/learning/containers, because the doc's CLI/dashboard paths need interactive login. |
| [Intelligence · Automatic Learning › Skill delivery](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/learned-skills) | `/intelligence/learned-skills` | ⚠️ Partial 💎 | The BuiltInAgent with learnedSkills runs and replies. The Space's snapshot is empty (manifest revision "0", skills: []), so copilotkit_load_skill / copilotkit_read_skill_file are never offered and delivery of a real Skill is unproven. The first run under dev-server load failed with "The learned-skills request timed out." (5 s default requestTimeoutMs). No Claude Agent SDK adapter exists, so this runs on BuiltInAgent (AI SDK), not the Claude server. |
| [Intelligence · Automatic Learning › User Memories](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/memories) | `/intelligence/memories` | ⚠️ Partial 💎 | Browser half works: useMemories() snapshot, realtime delta in about 2.5 s after a save, removeMemory (Forget). Agent half does not: with memory.access granting read-write, the run's Intelligence MCP lists only copilotkit_knowledge_base_shell, so save_memory/recall_memory/forget_memory never reach the agent and "Remember that..." saves nothing. /info reports runtimeEntitlements.features.memory: false for this Developer project. |
| [Intelligence · Trajectories › Overview](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/trajectories) | `/intelligence/trajectories` | 📖 Reference 💎 | Overview only. Trajectories are early access (enabled per project by CopilotKit engineers). |
| [Intelligence · Trajectories › Quickstart](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/trajectories-quickstart) | `/intelligence/trajectories-quickstart` | ⚠️ Partial 💎 | Only step 4 (the learning prop) can run, and it gets no Trajectory. Doc steps 1-3 (copilotkit local setup) need macOS + Docker Desktop, so the demo uses cloud Intelligence. Capture then fails: console "Trajectory capture did not start (TRAJECTORIES_ENTITLEMENT_UNAVAILABLE)", and trajectoryId stays null. Trajectories are early access per project. Chat still works. |
| [Intelligence · Trajectories › Capture interactions](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/capture-interactions) | `/intelligence/capture-interactions` | ⚠️ Partial 💎 | Provider learning prop, onError and the doc's ApproveButton (approveDeal then emitTrajectoryEvent) all run, and onError receives TRAJECTORIES_ENTITLEMENT_UNAVAILABLE. No Trajectory starts (trajectoryId null), so no events are saved and no rating thumbs appear on replies. Trajectories are early access, enabled per project by CopilotKit. |
| [Intelligence · Trajectories › Captured data](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/captured-data) | `/intelligence/captured-data` | 📖 Reference | Reference tables. The exclusion controls (data-copilotkit-ignore, beforeSend, capture flags) are exercised on /intelligence/standalone-collector. |
| [Intelligence · Trajectories › API reference](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/trajectories-reference) | `/intelligence/trajectories-reference` | 📖 Reference | API reference. Its options and methods are exercised on /intelligence/capture-interactions. |
| [Intelligence · Trajectories › Standalone collector](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/standalone-collector) | `/intelligence/standalone-collector` | ✅ Working | — |
| [Intelligence · Analytics & Channels › Product Analytics](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/analytics) | `/intelligence/analytics` | 📖 Reference 💎 | Dashboard view in the Intelligence web app; the doc says charts are not exported and gives no API. Not testable from this app. |
| [Intelligence · Analytics & Channels › Channels](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/channels) | `/intelligence/channels` | 📖 Reference 💎 | Requires a Slack or Teams workspace plus managed channels (this project's entitlement: managed_channels.max_channels = 0). Not testable locally. |
| [Intelligence · Hosting › Cloud-hosted](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/managed-intelligence-platform) | `/intelligence/managed-intelligence-platform` | 📖 Reference 💎 | Web-app walkthrough. The key it produces is what the Quickstart demo uses. |
| [Intelligence · Hosting › Self-hosted](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/self-hosting) | `/intelligence/self-hosting` | 📖 Reference 💎 | Requires a Team Self-hosted / Enterprise license and a Kubernetes cluster. Not testable locally. |
| [Intelligence · Hosting › AWS ECS/Fargate](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/self-hosting-ecs) | `/intelligence/self-hosting-ecs` | 📖 Reference 💎 | Requires a self-hosted license and an AWS account. Not testable locally. |
| [Intelligence · Hosting › Local evaluation](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/self-hosting-local) | `/intelligence/self-hosting-local` | 📖 Reference 💎 | Not runnable here: the doc says the CLI supports macOS + Docker Desktop and does not run on Windows. This machine is Windows 11 (Docker 29.8 is installed, but that does not help). |
| [Backend · Runtime › Copilot Runtime](https://docs.copilotkit.ai/claude-sdk-typescript/backend/copilot-runtime) | `/backend/copilot-runtime` | ✅ Working | — |
| [Backend · Runtime › Runtime HTTP endpoints](https://docs.copilotkit.ai/claude-sdk-typescript/backend/runtime-endpoints) | `/backend/runtime-endpoints` | ⚠️ Partial | Every route answers as documented, but a provider with useSingleEndpoint omitted never connects to the doc's single-route mount (POST-only exact path): it stays 'connecting' instead of auto-detecting. {false} against single-route also hangs in 'connecting'. |
| [Backend · Runtime › Use any model router](https://docs.copilotkit.ai/claude-sdk-typescript/backend/custom-agent) | `/backend/custom-agent` | ⚠️ Partial | AI SDK Quick Start / async factory / tools / reasoning / forwardedProps and both custom-generator samples work. Every TanStack AI sample fails: RUN_ERROR 'chat() needs a threadId. Pass a non-empty string…' (@tanstack/ai 1.7). AI SDK 'System Prompt, Context, and State' fails: 'AI_InvalidPromptError: System messages are not allowed in the prompt or messages fields'. |
| [Backend · Runtime › Write your own AG-UI agent](https://docs.copilotkit.ai/claude-sdk-typescript/backend/custom-ag-ui-agent) | `/backend/custom-ag-ui-agent` | ✅ Working | — |
| [Backend · Runtime › AgentRunner and persistence](https://docs.copilotkit.ai/claude-sdk-typescript/backend/agent-runner) | `/backend/agent-runner` | ✅ Working | — |
| [Backend · Runtime › Message history](https://docs.copilotkit.ai/claude-sdk-typescript/backend/message-history) | `/backend/message-history` | ✅ Working | — |
| [Backend · Runtime › Self-managed agents](https://docs.copilotkit.ai/claude-sdk-typescript/backend/self-managed-agents) | `/backend/self-managed-agents` | ⚠️ Partial | selfManagedAgents, agents__unsafe_dev_only and the key collision work (self-managed wins). The doc's dev sample verbatim (HttpAgent → http://localhost:8000) is blocked by CORS: the Quickstart agent server sends no Access-Control-Allow-Origin, so the browser run fails with 'Failed to fetch'. |
| [Backend · Runtime › Connect AG-UI agents](https://docs.copilotkit.ai/claude-sdk-typescript/backend/ag-ui) | `/backend/ag-ui` | ✅ Working | — |
| [Backend · Runtime › Deploy to any runtime](https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter) | `/runtime-server-adapter` | ⚠️ Partial | All 12 Bun / Node HTTP / Express / Hono servers, the Cloudflare Worker module and the Next.js multi-route route start and answer chat (BuiltInAgent openai/gpt-6-luna), single-route servers auto-detected. The Next.js single-route sample does not connect with the doc's frontend: the transport probe's GET …/info gets Next's 405 (POST-only route) and the chat never becomes usable. Deno, Elysia, React Router and TanStack Start samples are not runnable here (packages / runtime not installed). |
| [Backend · Runtime › Authentication](https://docs.copilotkit.ai/claude-sdk-typescript/auth) | `/auth` | ✅ Working | — |
| [Backend · Deployment › AWS AgentCore](https://docs.copilotkit.ai/claude-sdk-typescript/deploy/agentcore) | `/deploy/agentcore` | ⚠️ Partial | Not testable locally: a real AgentCore deployment (CLI templates, CDK, Cognito). The doc's 'I already have an agent' path works end to end against a local /invocations stand-in: CopilotSidebar replies, AgentCoreRunner returns an empty snapshot for a never-run thread, and an unset token reproduces the doc's 401 'Missing Authentication Token'. AgentCoreRunner does not type-check (TS2344 on of`<BaseEvent>`). |
| [Backend · Deployment › AWS Lambda](https://docs.copilotkit.ai/claude-sdk-typescript/deploy/aws-lambda) | `/deploy/aws-lambda` | ⚠️ Partial | Not testable locally: AWS Function URL / API Gateway / CDK / SAM. The doc's handlers run under a local emulator: Function URL handler chat works and streams progressively (21 chunks over ~2 s), REST payload-1.0 handler chat works, serverless-http buffered handler returns one buffered body. Needs @types/aws-lambda (never mentioned) — shimmed. |
| [Backend · Deployment › LangSmith Platform](https://docs.copilotkit.ai/claude-sdk-typescript/deploy/langsmith) | `/deploy/langsmith` | 📖 Reference | Doc body is only `<Content partial="integrations/langsmith/index.mdx" />` under a LangGraph/ADK title; no Claude Agent SDK content or code. |
| [Backend · Debugging › Inspector](https://docs.copilotkit.ai/claude-sdk-typescript/inspector) | `/inspector` | ✅ Working | — |
| [Backend · Debugging › VS Code Extension](https://docs.copilotkit.ai/claude-sdk-typescript/vs-code-extension) | `/vs-code-extension` | ⚠️ Partial | The extension itself runs only inside VS Code (not testable here). Its AG-UI Inspector data source works: GET /api/copilotkit/cpk-debug-events streams every runtime event (RUN_STARTED … RUN_FINISHED seen live). |
| [Other · Contributing › Code Contributions](https://docs.copilotkit.ai/claude-sdk-typescript/contributing/code-contributions) | `/contributing/code-contributions` | 📖 Reference | — |
| [Other · Contributing › Documentation Contributions](https://docs.copilotkit.ai/claude-sdk-typescript/contributing/docs-contributions) | `/contributing/docs-contributions` | 📖 Reference | — |
| [Harness › Doc drift](https://docs.copilotkit.ai/claude-sdk-typescript/quickstart) | `/doc-sync` | 📖 Reference | — |


---

## 9. Known issues / doc-vs-implementation discrepancies

Everything here was observed against the packages listed in the header, on 2026-11-20. The doc code is used as published; each notes page in the app repeats its own entries next to the source. Grouped as the sidebar groups them.

### 9.1 Cross-cutting

- **The Quickstart's install line does not resolve.** Unpinned, `@ag-ui/claude-agent-sdk` resolves to 0.0.9, which peers `@anthropic-ai/claude-agent-sdk@0.3.306` — incompatible with the doc's own `^0.2.58`, so `npm install` fails with `ERESOLVE`. This repo uses **0.0.6**, the newest adapter compatible with the doc's SDK range. [Quickstart](https://docs.copilotkit.ai/claude-sdk-typescript/quickstart)
- **The pinned `@ag-ui/client@1.0.2` does not type-check against runtime 1.89.** `@copilotkit/runtime` and `react-core` 1.89 type agents against their own `@ag-ui/client` 1.0.5, so the doc's `new HttpAgent(...)` (and `selfManagedAgents`, `agents__unsafe_dev_only`, `assistant.clone()`) are TS errors. Runtime behaviour is fine. Every such line carries a commented `@ts-expect-error`.
- **Adapter 0.0.6 triggers `[ag-ui][enforce] Removed unrecognised material` warnings** — it puts `threadId`/`runId` on `TEXT_MESSAGE_*` events, and the runtime strips them.
- **The Agent SDK inherits the host machine's Claude setup.** Its CLI child process loads the claude.ai connectors signed in on the machine (Gmail, Drive, Asana, Atlassian… ≈120 tools), even with `settingSources: []`; the adapter then streams that tool list, connector status and the backend's working directory to the browser in the `system:init` custom event. A bare `tools: []` agent will happily announce your personal connectors. No doc page mentions it. Fix used here: `ENABLE_CLAUDEAI_MCP_SERVERS=false` in `backend/.env` (an env switch the bundled CLI reads) — verified to leave only the adapter's own `ag_ui_update_state`.
- **Pieces the docs use but never define**: `zodShapeFromJsonSchema`, `normalizeClaudeAgentSdkModel`, `Emit`, `ExecuteTool`, the `tool as sdkTool` import (backend bridge); `runAgenticLoop`, `executeBackendTool`, `hasHeader`, `hasStructuredUserContent` (shared state); plus many leaf UI components and helpers per page. Minimal stand-ins live in `backend/src/doc-gaps.ts` and next to each route, marked as harness code.
- **`runWithClaudeAgentSdk` forgets earlier turns.** It builds a new adapter per request and the adapter keeps sessions per instance, so backend-tool routes start each turn without chat history; only state carries context.
- **The CLI starter is a different app.** `npx copilotkit@latest init --framework claude-sdk-typescript` needs a CopilotKit login, creates a hosted Intelligence project, and scaffolds a `node:http` + hono server (`createCopilotEndpoint`), Intelligence/openGenUI/A2UI/an Excalidraw MCP app, `@copilotkit/*` 1.79.0, adapter 0.0.3, `@ag-ui/core` 0.0.59 and `COPILOTKIT_AGENT_MODEL` — none of which matches the hand-wired path the same page prints.

### 9.2 Getting Started & Chat

- **Build with agents** — `npx skills add CopilotKit/CopilotKit/skills -y` installs 9 skills (the page describes 2 "and a few more") and took ~275 s on Windows; a shorter timeout leaves a silent partial install.
- **Chat controls** — `OpenChatButton`'s "no provider" guard can never fire, because `<CopilotKit>` already wraps children in a `CopilotChatConfigurationProvider`. `<CopilotPopup defaultOpen={false}>` inside `isModalDefaultOpen={false}` still mounts **open**. `defaultOpen` defaults to `true` on sidebar and popup (unstated). The feedback sample's `analytics` is undefined.
- **Prebuilt chat / sidebar / popup** — the suggestion hooks and `MainContent` they render are not printed; taken from the CopilotKit showcase.
- **CSS** — the token block reads `--halcyon-*` variables the page never defines; `--radius: 0` does not square the composer pill.
- **Slots** — `messageView={{ "data-testid": … }}` is TS2353 (the attribute is applied at runtime); the `Custom*` slot components are only `declare`d.
- **Headless UI** — `message-assistant.tsx` imports `react-markdown` without saying to install it; the transitive 8.0.7 that `react-core` pulls fails tsc on React 19, while v10 (installed here) compiles the verbatim code. `splitContent`'s `part.source` does not fit `Attachment.source` (TS2322). `createMessageId`, `Avatar`, `cn`, `AttachmentChip`, `ActivityWrapper` and the weather tool are unpublished.
- **Reasoning messages / Generative UI › Reasoning** — with zero config the reasoning card is **empty**: adapter 0.0.6 + SDK 0.2.141 on `claude-opus-4-8` emit `REASONING_START/END` but no `REASONING_MESSAGE_CONTENT`, because thinking display defaults to omitted. Passing `thinking: { type: "adaptive", display: "summarized" }` through the adapter options fixes it; no page says so. The doc's `CustomHeader` spreads props onto a `<button>` and leaks `elapsedSeconds` (React warning).
- **Multimodal** — `<CopilotChat onError={(e) => e.code}>` is TS2339 (union with the div's DOM `onError`). The adapter drops audio and video regardless of model; only JPEG/PNG/GIF/WebP and PDF reach Claude.
- **Voice** — `createClaudeHttpAgent` is imported but unpublished. The transcribe handler matches the substring `length`, so a too-*short* clip returns `audio_too_long`.

### 9.3 Threads, Frontend Tools, AG-UI Streams

- **Threads Drawer** — the page says a deployment without a license token shows a locked view; with only the cloud project key it is fully usable (`licenseStatus: "unknown"`, entitlements unavailable). Matches the page's own cloud-hosted paragraph.
- **Headless threads / Drawer** — after a reload, selecting a just-created thread intermittently draws an empty chat although the socket delivered the replay; a follow-up then runs without history. With the doc's thread-scoped `useAgent({ agentId: \`chat-${id}\` … })` mounted, `CopilotChat` drew nothing (the demo keeps it behind an off-by-default checkbox). `deleteThread` is destructured but never wired.
- **Messages sent before the thread connects are silently dropped** (all Intelligence-mode chats). The composer is enabled as soon as it renders, but the provider still has to POST `/agent/<id>/connect` and replay the thread over the realtime socket. A message submitted in that window produces no user bubble, no run request and no error. Reproduced headless on `/AG-UI-Streams/demo-chat` by typing immediately after load; waiting ~3 s works every time. The recorder's Threads handlers wait for the connect for this reason.
- **Threads lifecycle** — `setActiveThreadId(id, { explicit: false })` does not bring back the welcome screen; in the submit-time sample, `agent.threadId = id` is reverted to the configuration's id while a `CopilotChat` is mounted.
- **Bring your own thread system** — the example is LangGraph-only on this framework's tree; the Intelligence record never appeared live in the list without a reload.
- **Threads import** — no Claude Agent SDK import source exists.
- **Frontend tools / Tool-based** — step 1's `buildTools()` belongs to an unpublished direct Messages-API server; the adapter path needs no conversion.
- Under load the Intelligence realtime gateway intermittently returned `502 Timed out joining channel` / `Runner connection dropped`.

### 9.4 Generative UI

- **Tool rendering** — the `executeTool` joining `GET_WEATHER_TOOL` to the bridge, the backends for `search_flights` / `get_stock_price` / `roll_d20`, the shadcn `card`/`badge`, `MyToolRow` and `ToolTimeline` are unpublished. Tool names now arrive un-prefixed (`get_weather`), so the named renderer matches.
- **State rendering** — the backend steps (`set_notes` → `notes`) and the frontend steps (agent `shared-state-streaming`, keys `document` / `searches`) describe two different agents, so the page's "write a short poem" check cannot pass.
- **Components (declarative)** — the React runtime sample (TanStack `chat({...})`) is TS2345 and fails every run with `chat() needs a threadId` (`@tanstack/ai` 1.7). The seven sub-pages it links still resolve but are no longer in the sidebar.
- **A2UI** — the only agent-side code is Python (`from copilotkit import a2ui`); the TypeScript opt-out `getA2UITools()` exists only in `@ag-ui/langgraph`; `myCatalog` is defined on an off-sidebar page.
- **JSON Render / Hashbrown** — a dedicated single-route runtime 404s on `<runtimeUrl>/info`, so the chat never connects; they run in multi-route mode. Only part of each demo is printed; the hashbrown renderer's comment names a Python agent.
- **MCP Apps** — the fallback `https://mcp.excalidraw.com` answers `308 → /mcp`; `MCPAppsMiddleware` fetches with `redirect: "error"`, logs `MCP tool discovery failed … unexpected redirect`, and silently drops the server. `/mcp` works (`HARNESS_MCP_USE_DOC_DEFAULT=1` reproduces the failure).
- **Open generative UI** — the advanced `page.tsx` block is malformed (JSX never closed, `sandbox-functions.ts` fused into it); `VISUALIZATION_DESIGN_SKILL`, `Chat`, `./suggestions` and `agents` are unpublished.

### 9.5 Interactivity

- **Shared state** — the setState snippet replaces the whole state object; a snippet comment credits `PreferencesInjectorMiddleware`, which does not exist for this framework. The adapter adds its own `ag_ui_update_state` tool and appends state JSON to the system prompt — undocumented, and Rendering-in-app depends on it.
- **Streaming** — `emitStreamingDocumentState` expects raw Anthropic `content_block_*` events that the bridge never exposes (and raw SDK events would name the tool `mcp__copilotkit__write_document`, failing the doc's name check). Works here only through a 2-case tap marked as harness glue.
- **Agent read-only** — the doc's context-append snippet duplicates what the adapter already does; adding it puts every entry in the prompt twice.
- **useInterrupt — broken.** The Claude adapter never emits an interrupt, the sample registers no tool, and the `backend-tool-call` snippet region is missing upstream. The component itself works against an LLM-free probe agent that does emit one (`/human-in-the-loop/useInterrupt/probe`). The prose says `useHumanInTheLoop`; the code uses `useInterrupt`.
- **Headless HITL** — the `headless-promise-primitives` region is missing upstream; rebuilt from the prose.
- **Governed actions** — the inline `useInterrupt` pattern cannot fire on Claude; its `render` returning `null` is a TS error on 1.89. The tool-call card disappears after a decision, against the page's "auditable" guidance.
- **WebMCP** — `searchOrders` is undefined; tested against a labelled test double of `document.modelContext` (no native WebMCP available).
- **Sub-agents** — the run loop is described, not printed; the showcase's `Delegation.status` type allows only `"completed"`.

### 9.6 Intelligence

- **Plan vs entitlement** — `/info` reports `features.memory: false` on this Developer project, though the plans page lists User Memory for Developer. The agent then only gets `copilotkit_knowledge_base_shell`, never save/recall/forget, so "remember that…" saves nothing; the browser memory routes still answer 200/201.
- **Memories** — the doc's policy makes the browser read-only while its own `MemoryList` shows Forget (which would 403); `isFreePlan` and `authenticateApplicationUser` are undefined.
- Every Intelligence run also gets an undocumented `copilotkit_knowledge_base_shell` tool.
- **Learning** — no way to create a Learning Space from code is documented (only dashboard / interactive CLI).
- **Learned skills** — no Claude Agent SDK adapter, so the page uses BuiltInAgent; the 5 s `requestTimeoutMs` default times out under load.
- **Trajectories** — `TRAJECTORIES_ENTITLEMENT_UNAVAILABLE` on this project; the quickstart pins `@copilotkit/*@1.79.1`; the CLI local stack is macOS-only.
- **Standalone collector** — `capture.ts` calls `start()` at module load, which also runs during Next's server render; no receiving endpoint is printed.

### 9.7 Backend & Deployment

- **Custom agent** — every TanStack sample fails with `chat() needs a threadId`; `messages.unshift({ role: "system" })` is rejected by `ai` 7 (`AI_InvalidPromptError`); `openai(model, { apiKey })` is TS2554 and the key is ignored; `convertToolsToVercelAITools` hits a ToolSet clash; TanStack `modelOptions.thinking` is unknown.
- **Runtime endpoints / Server adapter** — the auto transport cannot reach a Next.js single-route (POST-only) route: its `GET /info` probe gets Next's own 405/404, so the provider stays "connecting". The doc's single-route filename is `[[...slug]]` while its comment says no catch-all is needed.
- **Self-managed agents** — the dev URL `http://localhost:8000` fails the CORS preflight against the Quickstart server, which sends no CORS headers.
- **Agent runner** — the SQLite 422 body says "Missing CopilotKitIntelligence configuration"; `./data` must already exist; without `identifyUser` the owner is `""`.
- **Message history** — the check script is TS2339 on `toolCallId`.
- **Auth** — `onRequest` verifies the token but never rejects an invalid one; `verifyJwt`, `verifyRequest`, `userOwnsThread` are undefined; tool gating is shown in Python only.
- **AgentCore** — `AgentCoreRunner` has `of<BaseEvent>(…)` TS2344 errors; imports an unused `InMemoryAgentRunner`. Tested against a local `/invocations` stand-in (no AWS).
- **AWS Lambda** — `@types/aws-lambda` needed but not mentioned; the REST section is incomplete. Tested under a local emulator.
- **LangSmith** — the page body is a LangGraph/ADK partial with nothing for this framework.
- **VS Code extension** — its data source `/cpk-debug-events` is missing from the endpoints table and is unauthenticated, exposing all agents' inputs.

---

## 10. Troubleshooting

The Troubleshooting doc group is out of scope as pages, but its content — plus everything that came up building this — maps onto this repo as:

| Symptom | Cause | Fix |
|---|---|---|
| Nothing streams on any route | Runtime cannot reach the agent server | `curl http://localhost:8000/health`. If the backend is elsewhere set `AGENT_URL`. |
| `RUN_STARTED` then `RUN_ERROR` | Agent-side failure, usually auth | Check the backend terminal; most often `ANTHROPIC_API_KEY` missing from `backend/.env`. |
| The agent lists Gmail / Drive / Asana tools | Agent SDK loaded this machine's claude.ai connectors | `ENABLE_CLAUDEAI_MCP_SERVERS=false` in `backend/.env`, restart the backend (§9.1). |
| `ERESOLVE` on `npm install` in `backend/` | Unpinned adapter resolved to 0.0.9 | Keep `@ag-ui/claude-agent-sdk@0.0.6` (§9.1). |
| `runtime_info_fetch_failed` / chat never connects on first load | CopilotKit's 5 s `/info` timeout vs a cold Turbopack compile | Reload once the route has compiled; before recording, warm routes first (below). |
| Dev server dies with `turbo-tasks … panicked … Restore of All … failed` | Corrupt Turbopack persistent cache (seen under heavy parallel load) | Stop the server, move `frontend/.next` away, restart. |
| Reasoning card is empty | Thinking display defaults to omitted | The adapter needs `thinking: { type: "adaptive", display: "summarized" }` (§9.2). |
| Threads routes show no persistence, `/info` mode is not "intelligence" | No Intelligence key | Set `CPK_INTELLIGENCE_API_KEY` in `frontend/.env.local`. |
| `TRAJECTORIES_ENTITLEMENT_UNAVAILABLE`, memories never saved by the agent | Project entitlements | Not fixable locally — needs CopilotKit to enable the feature on the project (§9.6). |
| MCP Apps agent never gets Excalidraw | Doc's fallback URL redirects | Use `MCP_SERVER_URL=https://mcp.excalidraw.com/mcp` (the default here). |
| Blank page, dev server pegged | Two Inspectors on one page | A nested `<CopilotKit>` route must set `nestedProvider: true` in its `lib/nav/*.ts` entry so the root Inspector stands down (`lib/inspector.ts`). |
| `better-sqlite3` "could not locate the bindings file" | npm 11 skipped its install script | `npm approve-scripts better-sqlite3 && npm rebuild better-sqlite3` in `frontend/`. |
| "OPENAI_API_KEY not configured" on the mic | Expected without the key | Set it, or use `/voice`'s sample-audio button. |
| Recorder: `Aborting before launching a browser` | Its pre-flight gives `GET /` 3 s; a cold compile or Turbopack's periodic cache compaction exceeds that | Open `/` once before recording; re-run the page — it is never a page bug. |
| Recorder: page fails in "Waiting for … hydration" | The demo has no chat composer, so nothing in `SELECTORS.chatReady` matches | Add the page's own first control to `chatReady` in `config/selectors.config.ts` (done for BYO threads, runtime endpoints, standalone collector, server-side runs). |
| Recorder: "Agent never produced a response" but the reply is on screen | The reply is ≤ 2 characters (`waitForReplyStart` needs > 2) | Don't prompt for one-word answers like "Reply only OK". |

---

## Recording the demos

`autorecorder/` drives every demo in Playwright and records a Loom-style clip (simulated VS Code with the relevant source on one side, the live demo on the other). Read `autorecorder/ADAPT.md` before changing it; `core/` is shared across framework repos and frozen.

```bash
cd autorecorder
npm run doctor        # must exit 0 — the definition of "adapted"
npm run nav:check     # every hasDemo nav route has a page entry, and vice versa
npm run record:each   # all 62 pages, one process each, 300 s cap (--timeout=420 to raise)
npm run record:each -- --filter=shared   # a subset; --from=<id> to resume
npm run manifest      # writes videos/MANIFEST.md + manifest.json (committed); the .webm files are not
```

Clips land in `autorecorder/videos/CLAUDESDK-TS-react-<NN>-<Name>.webm`, numbered in nav order. Pages live in `config/pages/<group>.ts`, effect-checking handlers in `actions/<group>.action.ts`. Warm the dev server before a full run (open each demo once) — the recorder's preflight and CopilotKit's `/info` both time out on cold compiles.

---

## Doc drift detection

`/doc-sync` fetches the markdown source behind every tracked doc page (the list is derived from `nav-config.ts`), diffs each against `doc-snapshot/`, replaces the snapshot, and ranks what moved: **High** for changed code fences or a page that now 404s, **Medium** for headings / frontmatter / prose beside changed code, **Low** for other prose. `doc-snapshot/CHANGELOG.md` records changes at the moment of discovery. `syncedAt` in `doc-snapshot/manifest.json` is the one machine-maintained sync date. Commit `doc-snapshot/` (`reports/` is gitignored).

---

## 11. Project structure

```
claude-sdk-typescript/
├── CLAUDE.md · README.md · .env.example
├── backend/                         Node + Express agent server (:8000)
│   ├── src/
│   │   ├── agent-server.ts          #region quickstart = the doc's server verbatim; then the roster loop
│   │   ├── claude-agent-sdk-adapter.ts   the doc's createClaudeAgentAdapter / runWithClaudeAgentSdk /
│   │   │                                  buildBackendToolServer, verbatim
│   │   ├── doc-gaps.ts              what the docs use but never define (§9.1)
│   │   └── agents/
│   │       ├── index.ts · types.ts  ALL_AGENTS from the 8 group files
│   │       ├── getting-started.ts · chat-custom.ts · threads-streams.ts · genui-controlled-open.ts
│   │       ├── genui-declarative.ts · interactivity.ts · intelligence.ts · backend-runtime.ts
│   │       └── <group>/             prompts, backend tools, probes per group
│   └── _retired/                    pages that left the docs (excluded from tsc)
│
├── frontend/                        Next.js App Router (:3000)
│   └── src/
│       ├── app/
│       │   ├── layout.tsx · page.tsx · status/ · doc-sync/
│       │   ├── api/copilotkit/[[...slug]]/route.ts        shared runtime (`default` + shared agents)
│       │   ├── api/copilotkit-<feature>/[[...slug]]/      per-feature runtimes (26 in all)
│       │   └── <one dir per doc route>/
│       │       ├── page.tsx         notes: doc link, status, source, discrepancies
│       │       └── demo-chat/       the live surface
│       ├── components/              providers.tsx (root <CopilotKit>), route-header, demo-frame,
│       │                            source-code, ui, + per-group helpers
│       ├── lib/
│       │   ├── nav-config.ts        stitches lib/nav/*.ts — nav, headers, /status, §8 all read it
│       │   ├── nav/<group>.ts       routes + statuses, one file per doc group
│       │   ├── agents/              agent ids on the shared runtime, per group
│       │   ├── inspector.ts         which provider owns the Inspector
│       │   └── source.ts · health.ts · doc-sync/
│       └── _retired/                retired pages (excluded from tsc)
│
├── autorecorder/                    Playwright clip recorder (see "Recording the demos")
│   ├── core/                        frozen, shared across framework repos
│   ├── config/                      project.config.ts · pages.config.ts · pages/<group>.ts
│   └── actions/                     <group>.action.ts handlers + index.ts
└── doc-snapshot/                    baseline for /doc-sync
```

The file to know is **`frontend/src/lib/nav/<group>.ts`**: a route's title, doc link, status and notes live there once, and the sidebar, route headers, `/status`, the recorder's `nav:check` and §8 above all read it.


---

## 12. References

Every doc page this repo tests, grouped as the doc sidebar groups them.

**Getting Started**
- [Quickstart](https://docs.copilotkit.ai/claude-sdk-typescript/quickstart)
- [Build with agents](https://docs.copilotkit.ai/claude-sdk-typescript/build-with-agents)

**Chat · Prebuilt Components**
- [CopilotChat](https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/chat)
- [CopilotSidebar](https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/sidebar)
- [CopilotPopup](https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/popup)
- [Open, close, and feedback](https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/chat-controls)

**Chat · Custom Look and Feel**
- [CSS Customization](https://docs.copilotkit.ai/claude-sdk-typescript/custom-look-and-feel/css)
- [Slots (Subcomponents)](https://docs.copilotkit.ai/claude-sdk-typescript/custom-look-and-feel/slots)
- [Markdown Rendering](https://docs.copilotkit.ai/claude-sdk-typescript/custom-look-and-feel/markdown)
- [Headless UI](https://docs.copilotkit.ai/claude-sdk-typescript/custom-look-and-feel/headless-ui)
- [Reasoning Messages](https://docs.copilotkit.ai/claude-sdk-typescript/custom-look-and-feel/reasoning-messages)

**Chat · Input & Reasoning**
- [Multimodal Attachments](https://docs.copilotkit.ai/claude-sdk-typescript/multimodal-attachments)
- [Voice](https://docs.copilotkit.ai/claude-sdk-typescript/voice)
- [Reasoning](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/reasoning)

**Threads**
- [Threads Drawer](https://docs.copilotkit.ai/claude-sdk-typescript/prebuilt-components/copilot-threads-drawer)
- [Headless Threads](https://docs.copilotkit.ai/claude-sdk-typescript/headless-threads)

**Frontend Tools**
- [Frontend tools](https://docs.copilotkit.ai/claude-sdk-typescript/frontend-tools)

**Generative UI · Controlled**
- [Components as Tools](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/tool-based)
- [Tool Call Rendering](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/tool-rendering)
- [State Rendering](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/state-rendering)

**Generative UI · Declarative**
- [Components and surfaces](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/components)
- [A2UI](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui)
- [JSON Render](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/json-render)
- [Hashbrown](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/hashbrown)

**Generative UI · Open-ended**
- [MCP Apps](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/mcp-apps)
- [Open Generative UI](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/open-generative-ui)

**Interactivity · Shared State**
- [Shared State](https://docs.copilotkit.ai/claude-sdk-typescript/shared-state)
- [Render agent state in your app](https://docs.copilotkit.ai/claude-sdk-typescript/shared-state/rendering-in-app)
- [State Streaming](https://docs.copilotkit.ai/claude-sdk-typescript/shared-state/streaming)
- [Agent Read-Only Context](https://docs.copilotkit.ai/claude-sdk-typescript/shared-state/agent-readonly)

**Interactivity · Human-in-the-loop**
- [HITL Overview](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop)
- [Pausing the Agent for Input](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop/useInterrupt)
- [Headless Interrupts](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop/headless)
- [Governed Action Approval UI](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop/governed-actions)
- [WebMCP](https://docs.copilotkit.ai/claude-sdk-typescript/webmcp)

**Agent Capabilities**
- [Sub-agents](https://docs.copilotkit.ai/claude-sdk-typescript/multi-agent/subagents)

**Intelligence · Get started**
- [Overview](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/overview)
- [Quickstart](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/quickstart)
- [Architecture](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/intelligence-platform)
- [Plans](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/plans)

**Intelligence · AG-UI Streams**
- [Overview](https://docs.copilotkit.ai/claude-sdk-typescript/AG-UI-Streams)
- [Bring your own thread system](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/bring-your-own-thread-system)
- [Server-side runs](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/server-side-runs)
- [Add to Existing Threads](https://docs.copilotkit.ai/claude-sdk-typescript/threads-import)
- [Thread & History Lifecycle](https://docs.copilotkit.ai/claude-sdk-typescript/threads-lifecycle)
- [Streams & Framework Threads](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/threads-explained)

**Intelligence · Automatic Learning**
- [Overview](https://docs.copilotkit.ai/claude-sdk-typescript/learning)
- [Skill delivery](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/learned-skills)
- [User Memories](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/memories)

**Intelligence · Trajectories**
- [Overview](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/trajectories)
- [Quickstart](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/trajectories-quickstart)
- [Capture interactions](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/capture-interactions)
- [Captured data](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/captured-data)
- [API reference](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/trajectories-reference)
- [Standalone collector](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/standalone-collector)

**Intelligence · Analytics & Channels**
- [Product Analytics](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/analytics)
- [Channels](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/channels)

**Intelligence · Hosting**
- [Cloud-hosted](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/managed-intelligence-platform)
- [Self-hosted](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/self-hosting)
- [AWS ECS/Fargate](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/self-hosting-ecs)
- [Local evaluation](https://docs.copilotkit.ai/claude-sdk-typescript/intelligence/self-hosting-local)

**Backend · Runtime**
- [Copilot Runtime](https://docs.copilotkit.ai/claude-sdk-typescript/backend/copilot-runtime)
- [Runtime HTTP endpoints](https://docs.copilotkit.ai/claude-sdk-typescript/backend/runtime-endpoints)
- [Use any model router](https://docs.copilotkit.ai/claude-sdk-typescript/backend/custom-agent)
- [Write your own AG-UI agent](https://docs.copilotkit.ai/claude-sdk-typescript/backend/custom-ag-ui-agent)
- [AgentRunner and persistence](https://docs.copilotkit.ai/claude-sdk-typescript/backend/agent-runner)
- [Message history](https://docs.copilotkit.ai/claude-sdk-typescript/backend/message-history)
- [Self-managed agents](https://docs.copilotkit.ai/claude-sdk-typescript/backend/self-managed-agents)
- [Connect AG-UI agents](https://docs.copilotkit.ai/claude-sdk-typescript/backend/ag-ui)
- [Deploy to any runtime](https://docs.copilotkit.ai/claude-sdk-typescript/runtime-server-adapter)
- [Authentication](https://docs.copilotkit.ai/claude-sdk-typescript/auth)

**Backend · Deployment**
- [AWS AgentCore](https://docs.copilotkit.ai/claude-sdk-typescript/deploy/agentcore)
- [AWS Lambda](https://docs.copilotkit.ai/claude-sdk-typescript/deploy/aws-lambda)
- [LangSmith Platform](https://docs.copilotkit.ai/claude-sdk-typescript/deploy/langsmith)

**Backend · Debugging**
- [Inspector](https://docs.copilotkit.ai/claude-sdk-typescript/inspector)
- [VS Code Extension](https://docs.copilotkit.ai/claude-sdk-typescript/vs-code-extension)

**Other · Contributing**
- [Code Contributions](https://docs.copilotkit.ai/claude-sdk-typescript/contributing/code-contributions)
- [Documentation Contributions](https://docs.copilotkit.ai/claude-sdk-typescript/contributing/docs-contributions)

