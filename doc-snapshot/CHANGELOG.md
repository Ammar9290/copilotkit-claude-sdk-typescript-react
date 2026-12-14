# Doc drift changelog

What the CopilotKit docs changed under this repo, written by the sync on
`/doc-sync`. Only pages that actually moved are recorded — a sync that finds
everything unchanged writes nothing here at all.

## 2026-12-14 (quickstart)

- quickstart: HIGH code, install (+1 / -1)

## 2026-12-09 (nav)

- sidebar: added /claude-sdk-typescript/generative-ui/components/surfaces, /claude-sdk-typescript/generative-ui/components/catalogs, /claude-sdk-typescript/generative-ui/components/standard-catalog, /claude-sdk-typescript/generative-ui/components/state-and-actions, /claude-sdk-typescript/generative-ui/components/theming, /claude-sdk-typescript/generative-ui/components/transports, /claude-sdk-typescript/generative-ui/components/markdown-mode, /claude-sdk-typescript/generative-ui/components/from-a2ui; removed none

## 2026-12-09 (webmcp, inspector, learning)

- inspector: LOW prose (+11 / -6)
- learning: MEDIUM structure (+9 / -4)
- webmcp: HIGH code, structure (+113 / -127)

## 2026-12-07

- multimodal-attachments: LOW prose (+1 / -1)
- prebuilt-components/copilot-threads-drawer: LOW prose (+1 / -1)
- generative-ui/components: LOW prose (+1 / -1)
- generative-ui/a2ui: LOW prose (+1 / -1)
- generative-ui/open-generative-ui: LOW prose (+1 / -1)
- shared-state/streaming: LOW prose (+2 / -2)
- shared-state/agent-readonly: LOW prose (+1 / -1)
- human-in-the-loop/governed-actions: LOW prose (+1 / -1)
- webmcp: HIGH code, structure (+112 / -29)
- threads-lifecycle: LOW prose (+2 / -2)
- AG-UI-Streams: LOW prose (+1 / -1)
- learning: LOW prose (+1 / -1)
- generative-ui/a2ui/dynamic-schema: LOW prose (+1 / -1)
- sidebar: added none; removed /claude-sdk-typescript/generative-ui/components/surfaces, /claude-sdk-typescript/generative-ui/components/catalogs, /claude-sdk-typescript/generative-ui/components/standard-catalog, /claude-sdk-typescript/generative-ui/components/state-and-actions, /claude-sdk-typescript/generative-ui/components/theming, /claude-sdk-typescript/generative-ui/components/transports, /claude-sdk-typescript/generative-ui/components/markdown-mode, /claude-sdk-typescript/generative-ui/components/from-a2ui

## 2026-12-02

- voice: HIGH code, structure (+20 / -91)
- generative-ui/mcp-apps: HIGH code, structure (+43 / -0)
- auth: LOW prose (+30 / -14)
- inspector: LOW prose (+1 / -1)
- (root): HIGH code, install, structure (+34 / -30)
- agent-config: HIGH code (+5 / -12)
- generative-ui/a2ui/dynamic-schema: HIGH code, structure (+58 / -34)
- generative-ui/a2ui/fixed-schema: HIGH code, structure (+131 / -120)
- programmatic-control: MEDIUM structure (+15 / -33)
- sidebar: baseline saved (84 pages)

Holds the 3 most recent dated entries. When a change lands on a fourth
date, the oldest entry is dropped. Entries are counted, not aged, so a gap of
weeks between changes does not expire anything.

## 2026-11-20

### 18:14 UTC — 78 pages, highest severity high

**High — CSS Customization**

`/claude-sdk-typescript/custom-look-and-feel/css` · route `/custom-look-and-feel/css` · under “CSS Customization”

60 code lines, 22 headings, 39 prose lines changed. The number of fenced code blocks changed.

````diff
- 
- 
- ## What is this?
+ ## What is this? [#what-is-this]
+ This page is for the v2 components from `@copilotkit/react-core/v2`. Parts
+ marked v1 apply only to the deprecated v1 package, `@copilotkit/react-ui`.
+ 
- ## Scoping the theme
````

**High — Headless UI**

`/claude-sdk-typescript/custom-look-and-feel/headless-ui` · route `/custom-look-and-feel/headless-ui` · under “Fully Headless UI”

18 code lines, 21 headings, 35 prose lines changed.

````diff
- # Fully Headless UI
- 
- > Build any UI — chat or not — on top of the CopilotKit primitives with zero UI opinions.
+ # Headless UI
+ > Build any UI (chat or not) on top of the CopilotKit primitives with zero UI opinions.
- 
- ## What is this?
+ ## What is this? [#what-is-this]
````

**High — Reasoning Messages**

`/claude-sdk-typescript/custom-look-and-feel/reasoning-messages` · route `/custom-look-and-feel/reasoning-messages` · under “Reasoning Messages”

56 code lines, 12 headings, 39 prose lines changed. The number of fenced code blocks changed.

````diff
- > Customize how reasoning (thinking) tokens from models like o1, o3, and o4-mini are displayed.
- 
+ > Customize how reasoning (thinking) tokens from models like `gpt-6-luna` are displayed.
- 
- Some models (like OpenAI's o1, o3, and o4-mini) emit **reasoning tokens**: internal
+ Some models (like `gpt-6-luna`) emit **reasoning tokens**: internal
- ## Default Behavior
+ ## Default Behavior [#default-behavior]
````

**High — Slots (Subcomponents)**

`/claude-sdk-typescript/custom-look-and-feel/slots` · route `/custom-look-and-feel/slots` · under “Slots (Subcomponents)”

44 code lines, 29 headings, 40 prose lines changed. The number of fenced code blocks changed.

````diff
- 
- 
- ## What is this?
+ ## What is this? [#what-is-this]
- 1. **Tailwind classes** — pass a string to add/override CSS classes
- 2. **Props override** — pass an object to override specific props on the default component
- 3. **Custom component** — pass your own React component to fully replace a slot
+ 1. **Tailwind classes**: pass a string to add/override CSS classes
````

**High — Frontend tools**

`/claude-sdk-typescript/frontend-tools` · route `/frontend-tools` · under “Frontend Tools”

6 code lines, 8 headings, 34 prose lines changed.

````diff
- 
- 
- 
- Open Inspector on localhost. Go to **Agents**, then **Frontend Tools**.
+ Open Inspector on localhost. Go to **Inspect**, then **Frontend Tools**.
- 
- ## What is this?
+ ## What is this? [#what-is-this]
````

**High — Reasoning**

`/claude-sdk-typescript/generative-ui/reasoning` · route `/generative-ui/reasoning` · under “Reasoning”

33 code lines, 8 headings, 28 prose lines changed. The number of fenced code blocks changed.

````diff
- > Surface the agent's thinking chain in the chat — default or fully custom.
- 
+ > Surface the agent's thinking chain in the chat, with the default card or a fully custom one.
- 
- ## What is this?
+ ## What is this? [#what-is-this]
- Some models (OpenAI's `o1`, `o3`, and `o4-mini`, Anthropic's thinking
+ Some models (`gpt-6-luna`, Anthropic's thinking
````

**High — State Rendering**

`/claude-sdk-typescript/generative-ui/state-rendering` · route `/generative-ui/state-rendering` · under “State Rendering”

29 code lines, 8 headings, 26 prose lines changed. The number of fenced code blocks changed.

````diff
- 
- 
- ## What is this?
+ ## What is this? [#what-is-this]
- <Callout type="info">
- **Free course:** See this pattern built end-to-end in [Build Interactive Agents with Generative UI](https://www.deeplearning.ai/short-courses/build-interactive-agents-with-generative-ui/) — a free DeepLearning.AI short course taught by CopilotKit's CEO covering the full Generative UI spectrum (Controlled, Declarative, and Open-Ended).
- </Callout>
- 
````

**High — Components as Tools**

`/claude-sdk-typescript/generative-ui/tool-based` · route `/generative-ui/tool-based` · under “Components as Tools”

17 code lines, 8 headings, 48 prose lines changed. The number of fenced code blocks changed.

````diff
- 
- 
- ## What is this?
+ ## What is this? [#what-is-this]
- decides when to show it, populates the data, and CopilotKit paints it.
+ decides when to show it, populates the data, and CopilotKit renders it.
- ## When should I use this?
+ ## When should I use this? [#when-should-i-use-this]
````

**High — Tool Call Rendering**

`/claude-sdk-typescript/generative-ui/tool-rendering` · route `/generative-ui/tool-rendering` · under “Tool Call Rendering”

67 code lines, 14 headings, 103 prose lines changed. The number of fenced code blocks changed.

````diff
- 
- 
- 
- ## What is this?
+ ## What is this? [#what-is-this]
- chat. Instead of showing raw JSON, you register a React component that draws
- a branded card for the call (arguments, live status, and the eventual
+ chat. By default, a tool call does not show in the chat. You register a
````

**High — Headless Threads**

`/claude-sdk-typescript/headless-threads` · route `/headless-threads` · under “Headless Threads”

21 code lines, 21 headings, 61 prose lines changed.

````diff
+ Your users want to see their saved conversations in your own layout and switch between them. `useThreads` gives you the list and the actions on it. Pass the selected `threadId` to your chat.
- ## What is this?
+ ## What is this? [#what-is-this]
- CopilotKit Rich Threads enable persistent, resumable multi-turn conversations. The `useThreads` hook lists, creates, renames, archives, and deletes CopilotKit Intelligence threads with realtime synchronization via WebSocket. Threads work with any agent framework — CopilotKit Intelligence stores conversation history server-side, so users can close their browser and pick up where they left off. It does not list or mutate native LangGraph, ADK, or other framework stores unless your backend explicitly bridges those systems. Thread metadata updates (renames, archives, new threads) appear on connected clients without polling.
+ The `useThreads` hook lists, creates, renames, archives, and deletes CopilotKit Intelligence threads with realtime synchronization via WebSocket. Threads work with any agent framework. CopilotKit Intelligence stores conversation history server-side, so users can close their browser and pick up where they left off. It does not list or mutate native LangGraph, ADK, or other framework stores unless your backend explicitly bridges those systems. Thread metadata updates (renames, archives, new threads) appear on connected clients without polling.
- ## When should I use this?
+ ## When should I use this? [#when-should-i-use-this]
- ## Prerequisites
````

**High — HITL Overview**

`/claude-sdk-typescript/human-in-the-loop` · route `/human-in-the-loop` · under “HITL Overview”

17 code lines, 12 headings, 81 prose lines changed. The number of fenced code blocks changed.

````diff
- 
- 
- 
- Open Inspector on localhost. Go to **Agents**, then **Frontend Tools**.
+ Open Inspector on localhost. Go to **Inspect**, then **Frontend Tools**.
- 
- ## What is this?
+ ## What is this? [#what-is-this]
````

**High — Sub-agents**

`/claude-sdk-typescript/multi-agent/subagents` · route `/multi-agent/subagents` · under “Sub-Agents”

39 code lines, 11 headings, 47 prose lines changed.

````diff
- 
- 
- ## What is this?
+ ## What is this? [#what-is-this]
- ## When should I use this?
+ ## When should I use this? [#when-should-i-use-this]
- - **Divide-and-conquer** — any problem that fits cleanly into parallel
+ - **Divide-and-conquer**, for any problem that fits cleanly into parallel
````

**High — Multimodal Attachments**

`/claude-sdk-typescript/multimodal-attachments` · route `/multimodal-attachments` · under “Multimodal Attachments”

11 code lines, 16 headings, 22 prose lines changed.

````diff
- You have a working CopilotChat and want users to attach files — images, PDFs, audio, video — that the AI can see and respond to. By the end of this guide, your chat will support drag-and-drop file attachments with previews, lightbox viewing, and multimodal AI responses.
+ You have a working CopilotChat and want users to attach files (images, PDFs, audio, video) that the AI can see and respond to. By the end of this guide, your chat will support drag-and-drop file attachments with previews, lightbox viewing, and multimodal AI responses.
- ## Quick start
+ ## Quick start [#quick-start]
- ## Configuration
+ ## Configuration [#configuration]
- | `enabled` | `boolean` | — | Enable file attachments in the chat input. |
+ | `enabled` | `boolean` | none | Enable file attachments in the chat input. |
````

**High — CopilotChat**

`/claude-sdk-typescript/prebuilt-components/chat` · route `/prebuilt-components/chat` · under “CopilotChat”

6 code lines, 12 headings, 20 prose lines changed.

````diff
- 
- 
- ## What is this?
+ ## What is this? [#what-is-this]
- ## When should I use this?
+ ## When should I use this? [#when-should-i-use-this]
- ## Basic setup
+ ## Basic setup [#basic-setup]
````

**High — Threads Drawer**

`/claude-sdk-typescript/prebuilt-components/copilot-threads-drawer` · route `/prebuilt-components/copilot-threads-drawer` · under “Threads Drawer”

40 code lines, 15 headings, 68 prose lines changed. The number of fenced code blocks changed.

````diff
- 
- ## What is this?
+ ## What is this? [#what-is-this]
- Under the hood it's a thin React wrapper around the self-contained
+ Internally, it's a thin React wrapper around the self-contained
- ## When should I use this?
+ ## When should I use this? [#when-should-i-use-this]
- server-side). <SignupLink surface="docs_drawer">Start managed onboarding</SignupLink> to create or select a project.
````

**High — CopilotPopup**

`/claude-sdk-typescript/prebuilt-components/popup` · route `/prebuilt-components/popup` · under “CopilotPopup”

3 code lines, 10 headings, 17 prose lines changed.

````diff
- 
- 
- ## What is this?
+ ## What is this? [#what-is-this]
- window on top of your page content. It's the lightest-weight way to add a
- copilot to an existing app. Drop it in once and a bubble appears in the
+ window on top of your page content. It adds a copilot to an existing app
+ without changing your page layout. Drop it in once and a bubble appears in the
````

**High — CopilotSidebar**

`/claude-sdk-typescript/prebuilt-components/sidebar` · route `/prebuilt-components/sidebar` · under “CopilotSidebar”

6 code lines, 10 headings, 21 prose lines changed.

````diff
- > Drop-in collapsible sidebar chat that wraps your main content.
- 
+ > Drop-in collapsible sidebar chat that docks beside your main content.
- 
- ## What is this?
+ ## What is this? [#what-is-this]
- app. It wraps your main content so the chat can slide out on demand, making it a good fit for in-app copilots that need to stay accessible without taking over the entire viewport.
+ app. It sits beside your main content and slides out on demand, making it a good fit for in-app copilots that need to stay accessible without taking over the entire viewport.
````

**High — Quickstart**

`/claude-sdk-typescript/quickstart` · routes `/quickstart`, `/doc-sync` · under “Quickstart”

14 code lines, 36 headings, 57 prose lines changed. The number of fenced code blocks changed.

````diff
- 
- ## Start with your coding agent
+ ## Start with your coding agent [#start-with-your-coding-agent]
- Ask your coding agent to follow the setup steps on this page for your selected framework and frontend.
+ <PageAgentPrompt />
- ## Prerequisites
+ ## Prerequisites [#prerequisites]
- - Node.js 20+
````

**High — Shared State**

`/claude-sdk-typescript/shared-state` · route `/shared-state` · under “Shared State”

33 code lines, 14 headings, 44 prose lines changed. The number of fenced code blocks changed.

````diff
- 
- ## What is shared state?
+ ## What is shared state? [#what-is-shared-state]
- Agentic Copilots maintain a shared state that seamlessly connects your UI with the agent's execution. This shared state system allows you to:
+ Agentic Copilots maintain a shared state that connects your UI with the agent's execution. This shared state lets you:
- Open Inspector on localhost. Open a thread, then click **State**.
- Agent state updates here as the run proceeds.
+ Open Inspector on localhost. Go to **Inspect**, then **Agent**.
````

**High — Agent Read-Only Context**

`/claude-sdk-typescript/shared-state/agent-readonly` · route `/shared-state/agent-readonly` · under “Agent Read-Only Context”

6 code lines, 12 headings, 54 prose lines changed.

````diff
- 
- 
- 
- Open Inspector on localhost. Go to **Agents**, then **Context**.
+ Open Inspector on localhost. Go to **Inspect**, then **Context**.
- 
- ## What is this?
+ ## What is this? [#what-is-this]
````

**High — State Streaming**

`/claude-sdk-typescript/shared-state/streaming` · route `/shared-state/streaming` · under “State Streaming”

6 code lines, 10 headings, 47 prose lines changed.

````diff
- 
- 
- ## What is this?
+ ## What is this? [#what-is-this]
- **State streaming** forwards the value of a specific tool argument
- straight into an agent state key *as the argument is being generated*.
+ **State streaming** copies one tool argument into an agent state key
+ while the model writes the argument.
````

**High — Thread & History Lifecycle**

`/claude-sdk-typescript/threads-lifecycle` · route `/threads-lifecycle` · under “Thread & History Lifecycle”

4 code lines, 24 headings, 60 prose lines changed.

````diff
- 
- ## What is this?
+ ## What is this? [#what-is-this]
- Every CopilotKit conversation is scoped to a **thread**, identified by a `threadId`. This page explains the full lifecycle of that thread on the client: how the id is created, how prior history is restored when a conversation loads, how to switch between threads or start a new one, and where CopilotKit's threads end and your agent framework's own persistence (e.g. a LangGraph checkpointer) begins.
+ Users leave a chat and come back later, or open an earlier conversation. Each conversation is a **thread** with its own `threadId`. This page shows how CopilotKit creates the id, restores history, and switches threads. It also shows where CopilotKit threads end and your agent framework's own persistence (for example, a LangGraph checkpointer) begins.
- This page describes the **v2** hooks and components imported from `@copilotkit/react-core/v2`. The v1 API (`useCopilotChat`, `initialMessages`, the v1 `useThreads`) behaves differently; see the [v1 vs v2 notes](#v1-vs-v2) at the end.
+ This page describes the hooks and components imported from `@copilotkit/react-core/v2`.
- ## The lifecycle at a glance
````

**High — Voice**

`/claude-sdk-typescript/voice` · route `/voice` · under “Voice”

48 code lines, 13 headings, 73 prose lines changed.

````diff
- 
- 
- You have a working chat surface and you want users to be able to speak instead of type. By the end of this guide, the chat composer will sprout a mic button, recorded audio will be transcribed by the runtime, and the transcript will auto-send to the agent like any other message.
+ You have a working chat surface and you want users to be able to speak instead of type. By the end of this guide, the chat composer will sprout a mic button, recorded audio will be transcribed by the runtime, and the transcript will appear in the composer, ready to send.
- ## When to use this
+ ## When to use this [#when-to-use-this]
- ## Frontend
+ ## Frontend [#frontend]
````

**Medium — Open, close, and feedback**

`/claude-sdk-typescript/prebuilt-components/chat-controls` · route `/prebuilt-components/chat-controls` · under “Open, close, and feedback”

7 headings, 54 prose lines changed.

````diff
- Two common controls for the prebuilt chat are opening it from your own UI and
- capturing thumbs-up / thumbs-down feedback on assistant messages.
+ This page covers two tasks for the prebuilt chat:
- ## Control the open state from your own UI
+ - [Open and close the chat from your own UI](#control-the-open-state-from-your-own-ui), for example from a button in your nav bar.
+ - [Capture thumbs-up and thumbs-down feedback](#capture-message-feedback-thumbs-up--down) on assistant replies.
+ ## Control the open state from your own UI [#control-the-open-state-from-your-own-ui]
+ 
````

**Medium — Render agent state in your app**

`/claude-sdk-typescript/shared-state/rendering-in-app` · route `/shared-state/rendering-in-app` · under “Render agent state in your app”

10 headings, 21 prose lines changed.

````diff
- [Shared state](/claude-sdk-typescript/shared-state) is most powerful when the agent's state shows up in
- your application UI, such as a dashboard, document canvas, map, or table. Because
+ [Shared state](/claude-sdk-typescript/shared-state) is most useful when the agent's state shows up in
+ your main view, such as a dashboard, document canvas, map, or table. Because
- ## The pattern
+ ## The pattern [#the-pattern]
- `useAgent` works in any component under `<CopilotKit>`. It doesn't have to be
+ [`useAgent`](/reference/v2/hooks/useAgent) works in any component under `<CopilotKit>`. It doesn't have to be
````

**Info — Overview**

`/claude-sdk-typescript/AG-UI-Streams` · route `/AG-UI-Streams`

Now tracked for the first time.

**Info — Authentication**

`/claude-sdk-typescript/auth` · route `/auth`

Now tracked for the first time.

**Info — Connect AG-UI agents**

`/claude-sdk-typescript/backend/ag-ui` · route `/backend/ag-ui`

Now tracked for the first time.

**Info — AgentRunner and persistence**

`/claude-sdk-typescript/backend/agent-runner` · route `/backend/agent-runner`

Now tracked for the first time.

**Info — Copilot Runtime**

`/claude-sdk-typescript/backend/copilot-runtime` · route `/backend/copilot-runtime`

Now tracked for the first time.

**Info — Write your own AG-UI agent**

`/claude-sdk-typescript/backend/custom-ag-ui-agent` · route `/backend/custom-ag-ui-agent`

Now tracked for the first time.

**Info — Use any model router**

`/claude-sdk-typescript/backend/custom-agent` · route `/backend/custom-agent`

Now tracked for the first time.

**Info — Message history**

`/claude-sdk-typescript/backend/message-history` · route `/backend/message-history`

Now tracked for the first time.

**Info — Runtime HTTP endpoints**

`/claude-sdk-typescript/backend/runtime-endpoints` · route `/backend/runtime-endpoints`

Now tracked for the first time.

**Info — Self-managed agents**

`/claude-sdk-typescript/backend/self-managed-agents` · route `/backend/self-managed-agents`

Now tracked for the first time.

**Info — Build with agents**

`/claude-sdk-typescript/build-with-agents` · route `/build-with-agents`

Now tracked for the first time.

**Info — Code Contributions**

`/claude-sdk-typescript/contributing/code-contributions` · route `/contributing/code-contributions`

Now tracked for the first time.

**Info — Documentation Contributions**

`/claude-sdk-typescript/contributing/docs-contributions` · route `/contributing/docs-contributions`

Now tracked for the first time.

**Info — Markdown Rendering**

`/claude-sdk-typescript/custom-look-and-feel/markdown` · route `/custom-look-and-feel/markdown`

Now tracked for the first time.

**Info — AWS AgentCore**

`/claude-sdk-typescript/deploy/agentcore` · route `/deploy/agentcore`

Now tracked for the first time.

**Info — AWS Lambda**

`/claude-sdk-typescript/deploy/aws-lambda` · route `/deploy/aws-lambda`

Now tracked for the first time.

**Info — LangSmith Platform**

`/claude-sdk-typescript/deploy/langsmith` · route `/deploy/langsmith`

Now tracked for the first time.

**Info — A2UI**

`/claude-sdk-typescript/generative-ui/a2ui` · route `/generative-ui/a2ui`

Now tracked for the first time.

**Info — Components and surfaces**

`/claude-sdk-typescript/generative-ui/components` · route `/generative-ui/components`

Now tracked for the first time.

**Info — Hashbrown**

`/claude-sdk-typescript/generative-ui/hashbrown` · route `/generative-ui/hashbrown`

Now tracked for the first time.

**Info — JSON Render**

`/claude-sdk-typescript/generative-ui/json-render` · route `/generative-ui/json-render`

Now tracked for the first time.

**Info — MCP Apps**

`/claude-sdk-typescript/generative-ui/mcp-apps` · route `/generative-ui/mcp-apps`

Now tracked for the first time.

**Info — Open Generative UI**

`/claude-sdk-typescript/generative-ui/open-generative-ui` · route `/generative-ui/open-generative-ui`

Now tracked for the first time.

**Info — Governed Action Approval UI**

`/claude-sdk-typescript/human-in-the-loop/governed-actions` · route `/human-in-the-loop/governed-actions`

Now tracked for the first time.

**Info — Headless Interrupts**

`/claude-sdk-typescript/human-in-the-loop/headless` · route `/human-in-the-loop/headless`

Now tracked for the first time.

**Info — Pausing the Agent for Input**

`/claude-sdk-typescript/human-in-the-loop/useInterrupt` · route `/human-in-the-loop/useInterrupt`

Now tracked for the first time.

**Info — Inspector**

`/claude-sdk-typescript/inspector` · route `/inspector`

Now tracked for the first time.

**Info — Product Analytics**

`/claude-sdk-typescript/intelligence/analytics` · route `/intelligence/analytics`

Now tracked for the first time.

**Info — Bring your own thread system**

`/claude-sdk-typescript/intelligence/bring-your-own-thread-system` · route `/intelligence/bring-your-own-thread-system`

Now tracked for the first time.

**Info — Capture interactions**

`/claude-sdk-typescript/intelligence/capture-interactions` · route `/intelligence/capture-interactions`

Now tracked for the first time.

**Info — Captured data**

`/claude-sdk-typescript/intelligence/captured-data` · route `/intelligence/captured-data`

Now tracked for the first time.

**Info — Channels**

`/claude-sdk-typescript/intelligence/channels` · route `/intelligence/channels`

Now tracked for the first time.

**Info — Architecture**

`/claude-sdk-typescript/intelligence/intelligence-platform` · route `/intelligence/intelligence-platform`

Now tracked for the first time.

**Info — Skill delivery**

`/claude-sdk-typescript/intelligence/learned-skills` · route `/intelligence/learned-skills`

Now tracked for the first time.

**Info — Cloud-hosted**

`/claude-sdk-typescript/intelligence/managed-intelligence-platform` · route `/intelligence/managed-intelligence-platform`

Now tracked for the first time.

**Info — User Memories**

`/claude-sdk-typescript/intelligence/memories` · route `/intelligence/memories`

Now tracked for the first time.

**Info — Overview**

`/claude-sdk-typescript/intelligence/overview` · route `/intelligence/overview`

Now tracked for the first time.

**Info — Plans**

`/claude-sdk-typescript/intelligence/plans` · route `/intelligence/plans`

Now tracked for the first time.

**Info — Quickstart**

`/claude-sdk-typescript/intelligence/quickstart` · route `/intelligence/quickstart`

Now tracked for the first time.

**Info — Self-hosted**

`/claude-sdk-typescript/intelligence/self-hosting` · route `/intelligence/self-hosting`

Now tracked for the first time.

**Info — AWS ECS/Fargate**

`/claude-sdk-typescript/intelligence/self-hosting-ecs` · route `/intelligence/self-hosting-ecs`

Now tracked for the first time.

**Info — Local evaluation**

`/claude-sdk-typescript/intelligence/self-hosting-local` · route `/intelligence/self-hosting-local`

Now tracked for the first time.

**Info — Server-side runs**

`/claude-sdk-typescript/intelligence/server-side-runs` · route `/intelligence/server-side-runs`

Now tracked for the first time.

**Info — Standalone collector**

`/claude-sdk-typescript/intelligence/standalone-collector` · route `/intelligence/standalone-collector`

Now tracked for the first time.

**Info — Streams & Framework Threads**

`/claude-sdk-typescript/intelligence/threads-explained` · route `/intelligence/threads-explained`

Now tracked for the first time.

**Info — Overview**

`/claude-sdk-typescript/intelligence/trajectories` · route `/intelligence/trajectories`

Now tracked for the first time.

**Info — Quickstart**

`/claude-sdk-typescript/intelligence/trajectories-quickstart` · route `/intelligence/trajectories-quickstart`

Now tracked for the first time.

**Info — API reference**

`/claude-sdk-typescript/intelligence/trajectories-reference` · route `/intelligence/trajectories-reference`

Now tracked for the first time.

**Info — Overview**

`/claude-sdk-typescript/learning` · route `/learning`

Now tracked for the first time.

**Info — Deploy to any runtime**

`/claude-sdk-typescript/runtime-server-adapter` · route `/runtime-server-adapter`

Now tracked for the first time.

**Info — Add to Existing Threads**

`/claude-sdk-typescript/threads-import` · route `/threads-import`

Now tracked for the first time.

**Info — VS Code Extension**

`/claude-sdk-typescript/vs-code-extension` · route `/vs-code-extension`

Now tracked for the first time.

**Info — WebMCP**

`/claude-sdk-typescript/webmcp` · route `/webmcp`

Now tracked for the first time.

---

## 2026-09-22

### 07:53 UTC — 13 pages, highest severity high

**High — Introduction**

`/claude-sdk-typescript` · routes `/`, `/doc-sync` · under “Quickstart”

19 code lines, 1 heading, 14 prose lines changed. The number of fenced code blocks changed.

````diff
- <IntelligenceOnboardingPrompt
- feature="learning"
- surface="docs_claude_sdk_typescript_quickstart"
- />
+ ## Start with your coding agent
+ Use this prompt to connect your Claude Agent SDK for TypeScript agent to CopilotKit and verify a working conversation. Your coding agent will follow this guide in your project, or you can work through the manual steps below.
+ 
+ Ask your coding agent to follow the setup steps on this page for your selected framework and frontend.
````

**High — Frontend Tools**

`/claude-sdk-typescript/frontend-tools` · route `/frontend-tools` · under “Registering a list of tools”

10 code lines, 1 heading, 14 prose lines changed. The number of fenced code blocks changed.

````diff
+ ## Registering a list of tools
+ 
+ `useFrontendTool` registers one tool per call, so it cannot be called in a loop
+ over a list whose length changes between renders. When the set of tools comes
+ from state, from props, or from a backend response, use
+ [`useFrontendTools`](/reference/hooks/useFrontendTools) instead. It takes an
+ array and runs a single effect over it, so the array can be empty on one render
+ and hold twenty entries on the next.
````

**High — Components as Tools**

`/claude-sdk-typescript/generative-ui/tool-based` · route `/generative-ui/tool-based` · under “Forward browser tools to Claude”

9 code lines, 1 heading, 31 prose lines changed. The number of fenced code blocks changed.

````diff
+ Import the React hook and Zod in the component that registers the tool. This also
+ applies to the built-in agent, which needs no backend tool-registration step.
+ 
+ ```tsx
+ import { useComponent } from "@copilotkit/react-core/v2";
+ import { z } from "zod";
+ ```
+ 
````

**High — Headless Threads**

`/claude-sdk-typescript/headless-threads` · route `/headless-threads` · under “Driving one agent per thread”

7 code lines, 1 heading, 19 prose lines changed. The number of fenced code blocks changed.

````diff
+ ## Driving one agent per thread
+ 
+ `useThreads` lists and switches threads. To read or run an agent **scoped to a
+ specific thread** — one open tab per thread, for instance — pass all three of
+ `agentId`, `runtimeAgentId` and `threadId` to `useAgent`:
+ 
+ ```tsx
+ const { agent } = useAgent({
````

**High — CopilotChat**

`/claude-sdk-typescript/prebuilt-components/chat` · route `/prebuilt-components/chat` · under “Basic setup” · in a `tsx` block

4 code lines, 7 prose lines changed. The number of fenced code blocks changed.

````diff
+ ```tsx
+ import { CopilotKit, CopilotChat } from "@copilotkit/react-core/v2";
+ import "@copilotkit/react-core/v2/styles.css";
+ ```
+ 
+ <Callout type="warn">
+ `@copilotkit/react-ui` also exports a component named `CopilotChat`. That one
+ is the [deprecated v1 chat](/claude-sdk-typescript/migrate/v2). This page documents the v2 chat,
````

**High — Threads Drawer**

`/claude-sdk-typescript/prebuilt-components/copilot-threads-drawer` · route `/prebuilt-components/copilot-threads-drawer` · under “When should I use this?”

27 code lines, 3 headings, 50 prose lines changed. The number of fenced code blocks changed.

````diff
- server-side). <SignupLink surface="docs_drawer">Get a free developer account</SignupLink> to set that up.
+ server-side). <SignupLink surface="docs_drawer">Start managed onboarding</SignupLink> to create or select a project.
- body="Get persistent threads and realtime sync on the free Developer tier."
+ body="Connect a managed project to get persistent threads and realtime sync."
+ <Callout type="warn">
+ **The Drawer ships only in `@copilotkit/react-core/v2`.** There is no v1
+ Drawer, so take the Drawer, the chat and the provider from that one package.
+ Watch the import path: `@copilotkit/react-ui` is the [deprecated v1
````

**High — CopilotPopup**

`/claude-sdk-typescript/prebuilt-components/popup` · route `/prebuilt-components/popup` · under “Basic setup” · in a `tsx` block

4 code lines, 7 prose lines changed. The number of fenced code blocks changed.

````diff
+ ```tsx
+ import { CopilotKit, CopilotPopup } from "@copilotkit/react-core/v2";
+ import "@copilotkit/react-core/v2/styles.css";
+ ```
+ 
+ <Callout type="warn">
+ `@copilotkit/react-ui` also exports a component named `CopilotPopup`. That one
+ is the [deprecated v1 popup](/claude-sdk-typescript/migrate/v2). This page documents the v2 popup,
````

**High — CopilotSidebar**

`/claude-sdk-typescript/prebuilt-components/sidebar` · route `/prebuilt-components/sidebar` · under “When should I use this?”

4 code lines, 11 prose lines changed. The number of fenced code blocks changed.

````diff
- use [`<CopilotChat>`](/claude-sdk-typescript/prebuilt-components/chat) directly.
+ use [`<CopilotChat>`](/claude-sdk-typescript/prebuilt-components/chat) directly. For saved
+ conversations and switching between them, the sidebar hosts the
+ [Threads Drawer](/claude-sdk-typescript/prebuilt-components/copilot-threads-drawer).
+ 
+ ```tsx
+ import { CopilotKit, CopilotSidebar } from "@copilotkit/react-core/v2";
+ import "@copilotkit/react-core/v2/styles.css";
````

**High — Quickstart**

`/claude-sdk-typescript/quickstart` · routes `/quickstart`, `/backend/copilot-runtime` · under “Quickstart”

19 code lines, 1 heading, 14 prose lines changed. The number of fenced code blocks changed.

````diff
- <IntelligenceOnboardingPrompt
- feature="learning"
- surface="docs_claude_sdk_typescript_quickstart"
- />
+ ## Start with your coding agent
+ Use this prompt to connect your Claude Agent SDK for TypeScript agent to CopilotKit and verify a working conversation. Your coding agent will follow this guide in your project, or you can work through the manual steps below.
+ 
+ Ask your coding agent to follow the setup steps on this page for your selected framework and frontend.
````

**Medium — Tool Call Rendering**

`/claude-sdk-typescript/generative-ui/tool-rendering` · route `/generative-ui/tool-rendering` · under “Tool inputs and results are separate”

1 heading, 15 prose lines changed.

````diff
+ ### Tool inputs and results are separate
+ 
+ In `useRenderTool`, `parameters` contains the **inputs** the agent sent to the
+ tool. It does not change into the tool's return value when `status` becomes
+ `"complete"`. The completed output arrives separately as `result`, a string.
+ For a tool that returns JSON, parse that string before reading its fields.
+ 
+ For example, `get_weather` might receive `{ "location": "Paris" }` and return
````

**Low — Slots**

`/claude-sdk-typescript/custom-look-and-feel/slots` · route `/custom-look-and-feel/slots` · under “Three levels deep”

4 prose lines changed.

````diff
+ The `assistantMessage` slot also holds `markdownRenderer`, which controls how
+ assistant markdown is rendered. It has its own guide:
+ [Markdown Rendering](/claude-sdk-typescript/custom-look-and-feel/markdown).
+ 
````

**Low — Sub-Agents**

`/claude-sdk-typescript/multi-agent/subagents` · route `/multi-agent/subagents` · under “Exposing sub-agents as tools”

9 prose lines changed.

````diff
+ <Callout type="warn">
+ Give every delegation a stable `id` and merge new entries by that `id`. The
+ client sends its copy of shared state back as run input on every run, so a
+ slot that blindly appends whatever it receives — a LangGraph
+ `Annotated[list, operator.add]` reducer, for example — concatenates the
+ entries the client just echoed onto the ones the agent already has, and the
+ log doubles when a thread is continued.
+ </Callout>
````

**Low — Voice**

`/claude-sdk-typescript/voice` · route `/voice` · under “Next.js API route”

24 prose lines changed.

````diff
+ <Callout type="warn" title="Without a service, `/transcribe` answers 503">
+ A runtime with no `transcriptionService` still serves the route, and answers every request
+ `503` with `{ "error": "service_not_configured" }`. The mic button never appears, so the
+ symptom is a chat with no voice input rather than a visible server error — check `/info` for
+ `audioFileTranscriptionEnabled` when voice silently doesn't show up.
+ </Callout>
+ <Callout type="warn" title="Calling `/transcribe` yourself">
+ The chat handles this for you; these are the rules if you post to the route directly. As
````

---

---

## 2026-09-09

### 08:18 UTC — 2 pages, highest severity high

**High — Multimodal Attachments**

`/claude-sdk-typescript/multimodal-attachments` · route `/multimodal-attachments` · under “Configuration”

9 code lines, 1 heading, 11 prose lines changed. The number of fenced code blocks changed.

````diff
+ | `maxConcurrentUploads` | `number` | `1` | How many files upload at the same time. See [Upload concurrency](#upload-concurrency). |
+ 
+ ## Upload concurrency
+ 
+ When a user attaches several files at once, they upload one at a time by default. Every picked file shows in the attachment queue immediately, whether or not its upload has started.
+ 
+ Set `maxConcurrentUploads` to upload several together — worth raising when your upload endpoint handles parallel requests:
+ 
````

**High — Open, close, and feedback**

`/claude-sdk-typescript/prebuilt-components/chat-controls` · route `/prebuilt-components/chat-controls` · under “Control the open state from your own UI”

20 code lines, 1 heading, 36 prose lines changed. The number of fenced code blocks changed.

````diff
+ ## Control the open state from your own UI
+ 
+ Pass `open` and `onOpenChange` to `<CopilotSidebar>` or `<CopilotPopup>` to own
+ the open state yourself. This is the controlled pattern: the surface renders
+ whatever `open` says, and every request to open or close (the toggle button,
+ click-outside on the popup) arrives on `onOpenChange` instead of moving the
+ surface directly.
+ 
````

---

---
