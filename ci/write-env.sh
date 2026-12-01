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
