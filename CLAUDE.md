# Claude Agent SDK (TypeScript) + react harness

<!-- GENERATED from registry.json by 2-shared/qa-kit/registry.py. Do not edit: change the registry entry. -->

Docs QA harness for CopilotKit + Claude Agent SDK (TypeScript) (react): https://docs.copilotkit.ai/claude-sdk-typescript. One route per doc page, doc code verbatim, one clip per working page. The goal is to find doc defects; fixes that hide one are banned.

## Rules

`.qa/` is the vendored copy of the shared tooling and rules (written by the sync script; never edit it here). Only the core is always loaded; open the pack for the job at hand.

@.qa/rules/CORE.md

- Building or changing a page, probing, findings: [.qa/rules/packs/build.md](.qa/rules/packs/build.md)
- Recorder actions and clips: [.qa/rules/packs/clip.md](.qa/rules/packs/clip.md)
- Doc drift and versions: [.qa/rules/packs/drift.md](.qa/rules/packs/drift.md)

Every clip is watched by a person before it is uploaded. Never review, score or summarise a recorded clip, and never build anything that does.

## This harness

- Ports (never 3000 / 8000):
  - **3370**: frontend (Next.js dev; every Copilot Runtime route at /api/copilotkit*)
  - **8490**: Claude Agent SDK agent server (backend/src/agent-server.ts, Express; doc 8000, AGENT_PORT)
- Keys: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `CPK_INTELLIGENCE_API_KEY`. Names in `.env.example`; values in gitignored env files locally and GitHub secrets in CI. Never print or commit them.
- The Claude agent runs on the doc's own model (claude-opus-4-8); OPENAI_API_KEY only for Whisper on /voice and gpt-6-luna examples.
- Each doc page is a route in `frontend/src/app/` with a chrome-free `/<route>/demo-chat`; the agent server mounts one agent per route at `POST /<id>`.
- Ports via the source's own overrides: AGENT_PORT=8490 (backend), AGENT_URL=http://localhost:8490 (frontend).
- Env files: `backend/.env` (ANTHROPIC_API_KEY) and `frontend/.env.local` (OPENAI_API_KEY, CPK_INTELLIGENCE_API_KEY, ANTHROPIC_API_KEY).
- Page statuses are taken from the team QA doc, not probed.
- Start everything: `bash start-all.sh`. Recorder: `autorecorder/` (`npm run record -- --pages=<id>`, `doctor`); `autorecorder/core/` is generated, never edited here.
- `assignment.json` is the single record per page: status, findings, and for a working page its clip.

## Working from this repo alone

The rules mention files of the pipeline workspace (`registry.json`, `2-shared/qa-kit/sync.sh`, `registry.py`, `3-output/`). Without that workspace:
- Shared tools are in `.qa/`: `python .qa/pages/deliver.py`, `node .qa/tools/drift.mjs`, `npx tsx ../.qa/tools/probe.mts` (from `autorecorder/`).
- Put downloaded CI runs and approved clips in `out/<YYYY-MM-DD>/runs/` and `out/<YYYY-MM-DD>/deliver/` (gitignored), in place of `3-output/<date>/`.
- Ports, CI settings, the rules and `autorecorder/core/` are set in the pipeline workspace: never edit them here; ask the owner.
