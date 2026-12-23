# CopilotKit + Claude Agent SDK (TypeScript) Test Suite

A navigable, working test harness for the CopilotKit ↔ Claude Agent SDK (TypeScript) integration — one route per page of the docs, each running the thing its page teaches.

| | |
|---|---|
| **Doc sync date** | 2026-11-20 — the doc tree was re-discovered and every page re-fetched on this date. Drift checks after that: `doc-snapshot/manifest.json` → `syncedAt` (see *Doc drift detection*). |
| **Docs tracked** | <https://docs.copilotkit.ai/claude-sdk-typescript> |
| **Frontend** | `@copilotkit/react-core` / `runtime` / `voice` / `a2ui-renderer` / `learning` / `sqlite-runner` **1.89.0** (v2 surface), `@ag-ui/client` 1.0.2 (pinned, per the Quickstart), Next.js 16.3.0, React 19.2.8 |
| **Backend** | `@ag-ui/claude-agent-sdk` **0.0.6**, `@anthropic-ai/claude-agent-sdk` 0.2.141 (`^0.2.58`), `@ag-ui/core` / `encoder` / `client` 1.0.2, Express 5.3, zod 4 |
| **Status** | 45 routes — **28 working · 12 partial · 1 broken · 4 reference** (§8; scope changed 2026-12-23). Live count on `/status`, computed from `nav-config.ts`. |
| **Type check** | `tsc --noEmit` is clean in `frontend/`, `backend/` and `autorecorder/`. Where a doc snippet does not type-check it is kept verbatim behind a commented `@ts-expect-error` and listed in §9. |
| **Recordings** | All **62/62** demo clips recorded 2026-11-20 on `claude-opus-4-8` (`npm run manifest:check` → 0 stale, 0 missing). `autorecorder/videos/MANIFEST.md` lists them; the `.webm` files themselves are not committed. See *Recording the demos*. |
| **CI** | none configured |

---

## 2. Overview

The Claude Agent SDK integration runs a Claude agent in your own Node process and exposes it to CopilotKit over the AG-UI protocol through `ClaudeAgentAdapter` from `@ag-ui/claude-agent-sdk`. The Next app never calls Anthropic itself: it talks to a Copilot Runtime route, which forwards each run to the agent server as an `HttpAgent`.

This repo turns every page under `docs.copilotkit.ai/claude-sdk-typescript` into a route, following the sidebar as restructured in November 2026 — Getting Started, Chat, Threads, Generative UI, Interactivity and Backend. Each route has two halves: a **notes page** (what the doc prescribes, what runs here, where they differ, with the running source read live off disk) and a **demo** at `<route>/demo-chat` (the chrome-free surface you actually test).

It is a QA instrument, not a showcase. The doc code is used as published; where it is incomplete or wrong the route is marked Partial or Broken and says exactly why rather than being quietly patched. §9 is that list.

Out of scope by decision: the **Concepts** and **Troubleshooting** sidebar groups (reference prose with nothing to run — §10 still translates the troubleshooting content into this repo's symptoms). Removed on 2026-12-23 by the owner's decision: Build with agents, MCP Apps, WebMCP, every Intelligence page, Write your own AG-UI agent, Message history, Self-managed agents, Deploy to any runtime, AWS AgentCore, AWS Lambda, Inspector and VS Code Extension (routes, agents and recorder entries deleted). Dynamic and Fixed Schema A2UI are back in the live sidebar and were rebuilt from the live pages on 2026-12-23. Pages from the previous doc structure that no longer exist (Agent Config, Programmatic Control) are retired, not deleted: their code is under `frontend/src/_retired/` and `backend/_retired/`, excluded from type-checking, and their nav entries are commented out in `frontend/src/lib/nav/harness.ts`.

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
  ├─ /api/copilotkit-voice/...              + TranscriptionService (Whisper)
  ├─ /api/copilotkit-{a2ui,components,ogui,declarative-*}/...  per-feature runtimes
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
| CopilotKit Intelligence key | — | Optional, but the Threads routes need it (`CPK_INTELLIGENCE_API_KEY`). Free Developer tier works; some Intelligence features need entitlements the Developer tier does not report (§9). |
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
| `ANTHROPIC_API_KEY` | `backend/.env` (+ `frontend/.env.local` for the AI-SDK / BuiltInAgent examples that call Anthropic from the Next process — Custom Agent) | **yes** | Authenticates the Claude Agent SDK. Nothing runs without it. |
| `CLAUDE_MODEL` | `backend/.env` | no | Model for every agent. Defaults to `claude-opus-4-8`, the Quickstart's value. |
| `AGENT_PORT` | `backend/.env` | no | Agent server port, default `8000`. Change together with `AGENT_URL`. |
| `ENABLE_CLAUDEAI_MCP_SERVERS` | `backend/.env` | **recommended: `false`** | Stops the Agent SDK's CLI from loading the claude.ai connectors signed in on this machine (Gmail, Drive, Asana…). Without it every agent sees and can announce your personal connectors (§9). |
| `AGENT_URL` | `frontend/.env.local` | no | Where runtimes forward runs. Default `http://localhost:8000`. |
| `CPK_INTELLIGENCE_API_KEY` | `frontend/.env.local` | for Threads | CopilotKit Intelligence project key. Server-side only — never `NEXT_PUBLIC_`. |
| `CPK_TELEMETRY_ID` | `frontend/.env.local` | no | Read by `@copilotkit/runtime` itself as its telemetry identity (no repo code touches it). Opt out of telemetry entirely with `COPILOTKIT_TELEMETRY_DISABLED=true`. |
| `COPILOTKIT_LICENSE_TOKEN` | `frontend/.env.local` | no | Passed to the Threads runtime as `licenseToken` only if set. Not needed with a cloud Intelligence key — the Threads Drawer is unlocked without it (§9). |
| `OPENAI_API_KEY` | `frontend/.env.local` | no | Whisper on `/voice`; BuiltInAgent `openai:` examples on Backend pages. |
| `NEXT_PUBLIC_DEMO_USER_ID` / `_NAME` | `frontend/.env.local` | no | The identity `identifyUser` reads, so threads and memories scope per user. |
| `NEXT_PUBLIC_COPILOTKIT_INSPECTOR` | `frontend/.env.local` | no | `off` disables the Inspector overlay app-wide. |

**Default ports:** frontend `3000`, backend `8000`.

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

#### `/generative-ui/a2ui/dynamic-schema` — Dynamic Schema A2UI · ✅ Working

- **Demonstrates:** The page's dashboard catalog (definitions / renderers / catalog) on the provider; the runtime has no `a2ui` block and `generate_a2ui` is auto-injected.
- **Open:** `/generative-ui/a2ui/dynamic-schema/demo-chat`
- **Try:** type `Show me my sales dashboard for this quarter`
- **Success:** A dashboard surface drawn with the catalog's components (metrics, charts, a table).
- **What was verified:** Probed 2026-12-23 on claude-opus-4-8: 3/4 runs render the dashboard from the provider catalog; 1 run the generated surface failed validation (Column: unrecognized key 'gap').

#### `/generative-ui/a2ui/fixed-schema` — Fixed Schema A2UI · ✅ Working

- **Demonstrates:** `flight_schema.json` on the agent, the backend `display_flight` tool returning `a2ui_operations`, `injectA2UITool: false` on its runtime, and the 5-component catalog on the provider.
- **Open:** `/generative-ui/a2ui/fixed-schema/demo-chat`
- **Try:** type `Find me a flight from SFO to JFK on United for $289`
- **Success:** A flight card with SFO → JFK, the United badge, $289 and a Book flight button.
- **What was verified:** Probed 2026-12-23 on claude-opus-4-8: 2/2, the flight card renders (SFO → JFK, United, $289).

#### `/generative-ui/json-render` — JSON Render · ✅ Working

- **Demonstrates:** Agent answers with one { root, elements } spec; a custom assistantMessage slot renders it through a @json-render/react registry (MetricCard, BarChart, PieChart).
- **Open:** `/generative-ui/json-render/demo-chat`
- **Try:** type `Show me the sales dashboard with metrics and a revenue chart`

#### `/generative-ui/hashbrown` — Hashbrown · ✅ Working

- **Demonstrates:** Agent streams a { ui: [...] } envelope; @hashbrownai/react's useJsonParser + useUiKit render each finished component progressively.
- **Open:** `/generative-ui/hashbrown/demo-chat`
- **Try:** type `Show me a Q4 sales dashboard. Include a total-revenue metric card, a pie chart of revenue by segment, and a bar chart of monthly revenue.`

### Generative UI · Open-ended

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

### Agent Capabilities

#### `/multi-agent/subagents` — Sub-agents · ✅ Working

- **Demonstrates:** A supervisor delegates to research / writing / critique sub-agents (backend tools on the doc bridge, one Messages-API call each); delegations stream into state and the DelegationLog renders them live.
- **Open:** `/multi-agent/subagents/demo-chat`
- **Try:** type `Write a short paragraph about why solar energy is growing.`

### Backend · Runtime

#### `/backend/copilot-runtime` — Copilot Runtime · ✅ Working

- **Demonstrates:** The doc's minimal runtime route with its `default` BuiltInAgent, a `my_agent` HttpAgent to the Claude server, the `forwardHeaders` policy checked header by header, and agent-name routing via /info.
- **Open:** `/backend/copilot-runtime/demo-chat`
- **Try:** type `Reply with exactly: hello from default`

#### `/backend/runtime-endpoints` — Runtime HTTP endpoints · ✅ Working

- **Demonstrates:** A raw HTTP console over every runtime route (multi-route on the shared runtime, single-route on its own), plus live provider/handler transport pairs.
- **Open:** `/backend/runtime-endpoints/demo-chat`
- **Try:** type `GET /info, POST /agent/default/run, GET /threads/:id/messages`
- **What was verified:** Probed 2026-12-23 (CopilotKit 1.92): every route answers its documented status and all six useSingleEndpoint provider/handler pairs connect or fail as the page's table says.

#### `/backend/custom-agent` — Use any model router · ⚠️ Partial

- **Demonstrates:** Every BuiltInAgent factory-mode sample (AI SDK, TanStack AI, custom generator; tools, reasoning, context/state, forwardedProps) registered side by side on one runtime.
- **Open:** `/backend/custom-agent/demo-chat`
- **Try:** type `Highlight the city Lisbon using the highlightCity tool.`
- **What was verified:** AI SDK Quick Start / tools / reasoning and the custom generator work. Every TanStack AI sample fails: RUN_ERROR 'chat() needs a threadId. Pass a non-empty string…' (@tanstack/ai 1.11, FINDINGS.md #3). AI SDK 'System Prompt, Context, and State' fails: 'System messages are not allowed in the prompt or messages fields' (ai 7.1, #4).

#### `/backend/agent-runner` — AgentRunner and persistence · ✅ Working

- **Demonstrates:** SqliteAgentRunner persisting a thread across reloads and runner instances, the doc's MyRunner subclass with onConcurrentRun: "supersede", and an out-of-process check of the in-memory limits.
- **Open:** `/backend/agent-runner/demo-chat`
- **Try:** type `Remember the word PINEAPPLE. Reply with exactly: noted`

#### `/backend/ag-ui` — Connect AG-UI agents · ✅ Working

- **Demonstrates:** The doc's useAgent AgentStatus and EventLog snippets on `research-agent`, beside a raw capture of every AG-UI event the run streams.
- **Open:** `/backend/ag-ui/demo-chat`
- **Try:** type `Research the topic: honeybees`

#### `/auth` — Authentication · ✅ Working

- **Demonstrates:** A Bearer JWT forwarded provider → runtime (onRequest verifies, identifyUser scopes threads, onBeforeHandler checks ownership) → agent, which reports the identity it received.
- **Open:** `/auth/demo-chat`
- **Try:** type `Who am I? Name and role.`

### Backend · Deployment

#### `/deploy/langsmith` — LangSmith Platform · 📖 Reference

- **Demonstrates:** A LangGraph / Google ADK deployment page whose body is a single unresolved include — nothing to implement.
- **Open:** notes page only — no live surface (reference material or not runnable locally).
- **What was verified:** Doc body is only `<Content partial="integrations/langsmith/index.mdx" />` under a LangGraph/ADK title; no Claude Agent SDK content or code.

### Other · Contributing

#### `/contributing/code-contributions` — Code Contributions · 📖 Reference

- **Demonstrates:** How to contribute code to CopilotKit itself — reference only, nothing to run in this harness.
- **Open:** notes page only — no live surface (reference material or not runnable locally).

#### `/contributing/docs-contributions` — Documentation Contributions · 📖 Reference

- **Demonstrates:** How to contribute to the CopilotKit docs — reference only.
- **Open:** notes page only — no live surface (reference material or not runnable locally).

---

## 8. Testing checklist / current status

Generated from `nav-config.ts` — the same data `/status` renders live. **45 routes:** 28 working · 12 partial · 1 broken · 4 reference. 💎 = needs a CopilotKit Intelligence key / premium entitlement to fully exercise.

| Doc page | Route | Status | Notes |
|---|---|---|---|
| [Getting Started › Quickstart](https://docs.copilotkit.ai/claude-sdk-typescript/quickstart) | `/quickstart` | ✅ Working | Chat works end to end. Doc drift: the install command fails with ERESOLVE (unpinned @ag-ui/claude-agent-sdk → 0.0.9 needs claude-agent-sdk 0.3.306; 0.0.6 used), HttpAgent from the pinned @ag-ui/client 1.0.2 fails type-checking against runtime 1.89, and adapter 0.0.6 triggers [ag-ui][enforce] console warnings. |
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
| [Generative UI · Declarative › Dynamic Schema A2UI](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui/dynamic-schema) | `/generative-ui/a2ui/dynamic-schema` | ✅ Working | Probed 2026-12-23 on claude-opus-4-8: 3/4 runs render the dashboard from the provider catalog; 1 run the generated surface failed validation (Column: unrecognized key 'gap'). |
| [Generative UI · Declarative › Fixed Schema A2UI](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui/fixed-schema) | `/generative-ui/a2ui/fixed-schema` | ✅ Working | Probed 2026-12-23 on claude-opus-4-8: 2/2, the flight card renders (SFO → JFK, United, $289). |
| [Generative UI · Declarative › JSON Render](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/json-render) | `/generative-ui/json-render` | ✅ Working | — |
| [Generative UI · Declarative › Hashbrown](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/hashbrown) | `/generative-ui/hashbrown` | ✅ Working | — |
| [Generative UI · Open-ended › Open Generative UI](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/open-generative-ui) | `/generative-ui/open-generative-ui` | ✅ Working | Greeting card streams into a sandboxed iframe; sandbox-function bridge reaches the host (evaluateExpression logged). Observed the generated UI call evaluateExpression("76") with a bare string, so the doc handler returned 'Unsupported characters'. Advanced page.tsx code block on the doc is malformed (unclosed JSX fused with sandbox-functions.ts). |
| [Interactivity · Shared State › Shared State](https://docs.copilotkit.ai/claude-sdk-typescript/shared-state) | `/shared-state` | ✅ Working | — |
| [Interactivity · Shared State › Render agent state in your app](https://docs.copilotkit.ai/claude-sdk-typescript/shared-state/rendering-in-app) | `/shared-state/rendering-in-app` | ✅ Working | — |
| [Interactivity · Shared State › State Streaming](https://docs.copilotkit.ai/claude-sdk-typescript/shared-state/streaming) | `/shared-state/streaming` | ⚠️ Partial | Streaming works end to end, but only through harness glue: the doc's emitStreamingDocumentState consumes raw Anthropic stream events from an unpublished direct Messages-API loop; the doc bridge (ClaudeAgentAdapter) never exposes raw events, so a 2-case tap re-shapes AG-UI TOOL_CALL_START/ARGS into that shape. |
| [Interactivity · Shared State › Agent Read-Only Context](https://docs.copilotkit.ai/claude-sdk-typescript/shared-state/agent-readonly) | `/shared-state/agent-readonly` | ✅ Working | — |
| [Interactivity · Human-in-the-loop › HITL Overview](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop) | `/human-in-the-loop` | ✅ Working | — |
| [Interactivity · Human-in-the-loop › Pausing the Agent for Input](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop/useInterrupt) | `/human-in-the-loop/useInterrupt` | ❌ Broken | No picker ever appears against Claude (waited 90s; Claude replies that 'the scheduling tool (schedule_meeting) isn't available'): @ag-ui/claude-agent-sdk 0.0.6 never emits an on_interrupt CUSTOM event or a RUN_FINISHED interrupt outcome, the doc sample registers no tool, and the backend snippet is missing ('backend-tool-call' region). The page's prose says useHumanInTheLoop is used instead, contradicting its own code. The same component works against the harness probe (/human-in-the-loop/useInterrupt/probe). |
| [Interactivity · Human-in-the-loop › Headless Interrupts](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop/headless) | `/human-in-the-loop/headless` | ⚠️ Partial | The page publishes no code for this framework (region 'headless-promise-primitives' missing); the working demo is reconstructed from its prose. The showcase file behind the Code tab waits for an on_interrupt event the Claude adapter never emits. |
| [Interactivity · Human-in-the-loop › Governed Action Approval UI](https://docs.copilotkit.ai/claude-sdk-typescript/human-in-the-loop/governed-actions) | `/human-in-the-loop/governed-actions` | ⚠️ Partial | The useHumanInTheLoop pattern works on Claude. The inline useInterrupt pattern cannot fire (adapter never interrupts) and its sample fails tsc (render returns null; 1.89 types it as ReactElement) — it only works against the harness probe. |
| [Agent Capabilities › Sub-agents](https://docs.copilotkit.ai/claude-sdk-typescript/multi-agent/subagents) | `/multi-agent/subagents` | ✅ Working | — |
| [Backend · Runtime › Copilot Runtime](https://docs.copilotkit.ai/claude-sdk-typescript/backend/copilot-runtime) | `/backend/copilot-runtime` | ✅ Working | — |
| [Backend · Runtime › Runtime HTTP endpoints](https://docs.copilotkit.ai/claude-sdk-typescript/backend/runtime-endpoints) | `/backend/runtime-endpoints` | ✅ Working | Probed 2026-12-23 (CopilotKit 1.92): every route answers its documented status and all six useSingleEndpoint provider/handler pairs connect or fail as the page's table says. |
| [Backend · Runtime › Use any model router](https://docs.copilotkit.ai/claude-sdk-typescript/backend/custom-agent) | `/backend/custom-agent` | ⚠️ Partial | AI SDK Quick Start / tools / reasoning and the custom generator work. Every TanStack AI sample fails: RUN_ERROR 'chat() needs a threadId. Pass a non-empty string…' (@tanstack/ai 1.11, FINDINGS.md #3). AI SDK 'System Prompt, Context, and State' fails: 'System messages are not allowed in the prompt or messages fields' (ai 7.1, #4). |
| [Backend · Runtime › AgentRunner and persistence](https://docs.copilotkit.ai/claude-sdk-typescript/backend/agent-runner) | `/backend/agent-runner` | ✅ Working | — |
| [Backend · Runtime › Connect AG-UI agents](https://docs.copilotkit.ai/claude-sdk-typescript/backend/ag-ui) | `/backend/ag-ui` | ✅ Working | — |
| [Backend · Runtime › Authentication](https://docs.copilotkit.ai/claude-sdk-typescript/auth) | `/auth` | ✅ Working | — |
| [Backend · Deployment › LangSmith Platform](https://docs.copilotkit.ai/claude-sdk-typescript/deploy/langsmith) | `/deploy/langsmith` | 📖 Reference | Doc body is only `<Content partial="integrations/langsmith/index.mdx" />` under a LangGraph/ADK title; no Claude Agent SDK content or code. |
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
- **Frontend tools / Tool-based** — step 1's `buildTools()` belongs to an unpublished direct Messages-API server; the adapter path needs no conversion.
- Under load the Intelligence realtime gateway intermittently returned `502 Timed out joining channel` / `Runner connection dropped`.

### 9.4 Generative UI

- **Tool rendering** — the `executeTool` joining `GET_WEATHER_TOOL` to the bridge, the backends for `search_flights` / `get_stock_price` / `roll_d20`, the shadcn `card`/`badge`, `MyToolRow` and `ToolTimeline` are unpublished. Tool names now arrive un-prefixed (`get_weather`), so the named renderer matches.
- **State rendering** — the backend steps (`set_notes` → `notes`) and the frontend steps (agent `shared-state-streaming`, keys `document` / `searches`) describe two different agents, so the page's "write a short poem" check cannot pass.
- **Components (declarative)** — the React runtime sample (TanStack `chat({...})`) is TS2345 and fails every run with `chat() needs a threadId` (`@tanstack/ai` 1.7). The seven sub-pages it links still resolve but are no longer in the sidebar.
- **A2UI** — the only agent-side code is Python (`from copilotkit import a2ui`); the TypeScript opt-out `getA2UITools()` exists only in `@ag-ui/langgraph`; `myCatalog` is defined on an off-sidebar page.
- **JSON Render / Hashbrown** — a dedicated single-route runtime 404s on `<runtimeUrl>/info`, so the chat never connects; they run in multi-route mode. Only part of each demo is printed; the hashbrown renderer's comment names a Python agent.
- **Open generative UI** — the advanced `page.tsx` block is malformed (JSX never closed, `sandbox-functions.ts` fused into it); `VISUALIZATION_DESIGN_SKILL`, `Chat`, `./suggestions` and `agents` are unpublished.

### 9.5 Interactivity

- **Shared state** — the setState snippet replaces the whole state object; a snippet comment credits `PreferencesInjectorMiddleware`, which does not exist for this framework. The adapter adds its own `ag_ui_update_state` tool and appends state JSON to the system prompt — undocumented, and Rendering-in-app depends on it.
- **Streaming** — `emitStreamingDocumentState` expects raw Anthropic `content_block_*` events that the bridge never exposes (and raw SDK events would name the tool `mcp__copilotkit__write_document`, failing the doc's name check). Works here only through a 2-case tap marked as harness glue.
- **Agent read-only** — the doc's context-append snippet duplicates what the adapter already does; adding it puts every entry in the prompt twice.
- **useInterrupt — broken.** The Claude adapter never emits an interrupt, the sample registers no tool, and the `backend-tool-call` snippet region is missing upstream. The component itself works against an LLM-free probe agent that does emit one (`/human-in-the-loop/useInterrupt/probe`). The prose says `useHumanInTheLoop`; the code uses `useInterrupt`.
- **Headless HITL** — the `headless-promise-primitives` region is missing upstream; rebuilt from the prose.
- **Governed actions** — the inline `useInterrupt` pattern cannot fire on Claude; its `render` returning `null` is a TS error on 1.89. The tool-call card disappears after a decision, against the page's "auditable" guidance.
- **Sub-agents** — the run loop is described, not printed; the showcase's `Delegation.status` type allows only `"completed"`.

### 9.7 Backend & Deployment

- **Custom agent** — every TanStack sample fails with `chat() needs a threadId`; `messages.unshift({ role: "system" })` is rejected by `ai` 7 (`AI_InvalidPromptError`); `openai(model, { apiKey })` is TS2554 and the key is ignored; `convertToolsToVercelAITools` hits a ToolSet clash; TanStack `modelOptions.thinking` is unknown.
- **Runtime endpoints** — the auto transport cannot reach a Next.js single-route (POST-only) route: its `GET /info` probe gets Next's own 405/404, so the provider stays "connecting". The doc's single-route filename is `[[...slug]]` while its comment says no catch-all is needed.
- **Agent runner** — the SQLite 422 body says "Missing CopilotKitIntelligence configuration"; `./data` must already exist; without `identifyUser` the owner is `""`.
- **Auth** — `onRequest` verifies the token but never rejects an invalid one; `verifyJwt`, `verifyRequest`, `userOwnsThread` are undefined; tool gating is shown in Python only.
- **LangSmith** — the page body is a LangGraph/ADK partial with nothing for this framework.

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
│   │       ├── index.ts · types.ts  ALL_AGENTS from the 7 group files
│   │       ├── getting-started.ts · chat-custom.ts · threads-streams.ts · genui-controlled-open.ts
│   │       ├── genui-declarative.ts · interactivity.ts · backend-runtime.ts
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
- [Dynamic Schema A2UI](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui/dynamic-schema)
- [Fixed Schema A2UI](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/a2ui/fixed-schema)
- [JSON Render](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/json-render)
- [Hashbrown](https://docs.copilotkit.ai/claude-sdk-typescript/generative-ui/hashbrown)

**Generative UI · Open-ended**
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

**Agent Capabilities**
- [Sub-agents](https://docs.copilotkit.ai/claude-sdk-typescript/multi-agent/subagents)







**Backend · Runtime**
- [Copilot Runtime](https://docs.copilotkit.ai/claude-sdk-typescript/backend/copilot-runtime)
- [Runtime HTTP endpoints](https://docs.copilotkit.ai/claude-sdk-typescript/backend/runtime-endpoints)
- [Use any model router](https://docs.copilotkit.ai/claude-sdk-typescript/backend/custom-agent)
- [AgentRunner and persistence](https://docs.copilotkit.ai/claude-sdk-typescript/backend/agent-runner)
- [Connect AG-UI agents](https://docs.copilotkit.ai/claude-sdk-typescript/backend/ag-ui)
- [Authentication](https://docs.copilotkit.ai/claude-sdk-typescript/auth)

**Backend · Deployment**
- [LangSmith Platform](https://docs.copilotkit.ai/claude-sdk-typescript/deploy/langsmith)


**Other · Contributing**
- [Code Contributions](https://docs.copilotkit.ai/claude-sdk-typescript/contributing/code-contributions)
- [Documentation Contributions](https://docs.copilotkit.ai/claude-sdk-typescript/contributing/docs-contributions)

