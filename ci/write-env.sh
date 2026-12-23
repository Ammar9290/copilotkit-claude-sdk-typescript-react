#!/usr/bin/env bash
# CI only: writes backend/.env and frontend/.env.local from the job's secrets (never logged). Called by the generated
# .github/workflows/daily.yml; this file is the repo-specific part of that workflow.
# The Claude agent keeps the doc's own model (claude-opus-4-8 default); OpenAI (gpt-6-luna) only for Whisper/BuiltInAgent examples.
set -eu
: > backend/.env
: > frontend/.env.local
printf 'AGENT_PORT=8490\nENABLE_CLAUDEAI_MCP_SERVERS=false\n' >> backend/.env
printf 'AGENT_URL=http://localhost:8490\n' >> frontend/.env.local
if [ -n "${ANTHROPIC_API_KEY:-}" ]; then
  printf 'ANTHROPIC_API_KEY=%s\n' "$ANTHROPIC_API_KEY" >> backend/.env
  printf 'ANTHROPIC_API_KEY=%s\n' "$ANTHROPIC_API_KEY" >> frontend/.env.local
else
  echo "::warning::secret ANTHROPIC_API_KEY is not set; the servers start, but every Claude agent call fails"
fi
if [ -n "${OPENAI_API_KEY:-}" ]; then
  printf 'OPENAI_API_KEY=%s\n' "$OPENAI_API_KEY" >> frontend/.env.local
else
  echo "::warning::secret OPENAI_API_KEY is not set; Voice (Whisper) and gpt-6-luna examples fail"
fi
if [ -n "${CPK_INTELLIGENCE_API_KEY:-}" ]; then
  printf 'CPK_INTELLIGENCE_API_KEY=%s\n' "$CPK_INTELLIGENCE_API_KEY" >> frontend/.env.local
else
  echo "::warning::secret CPK_INTELLIGENCE_API_KEY is not set; the Threads pages fail"
fi

# HARNESS (owner decision 2026-12-14, was Sonnet 5.5 since 2026-12-09): run every Claude agent on Haiku 5.5 to cut API cost.
# Set through the docs' own model variables (CLAUDE_MODEL / ANTHROPIC_MODEL and the subagent ones);
# no doc code is changed. Unset these lines to go back to each page's default model.
# Exception (owner decision 2026-12-23): the A2UI agents keep the docs' claude-opus-4-8 via A2UI_MODEL
# (read in backend/src/agent-server.ts); every other agent stays on Haiku.
for f in backend/.env frontend/.env.local; do
  printf 'CLAUDE_MODEL=claude-haiku-5-5\nCLAUDE_SUBAGENT_MODEL=claude-haiku-5-5\nANTHROPIC_MODEL=claude-haiku-5-5\nANTHROPIC_SUBAGENT_MODEL=claude-haiku-5-5\nSUBAGENTS_MODEL=claude-haiku-5-5\nA2UI_MODEL=claude-opus-4-8\n' >> "$f"
done
