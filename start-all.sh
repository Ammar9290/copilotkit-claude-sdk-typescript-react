#!/usr/bin/env bash
# HARNESS: starts every Claude Agent SDK (TypeScript) + React server on its harness ports (QA-RULES §4: never 3000/8000).
#   8490 Claude Agent SDK agent server (backend/src/agent-server.ts; doc: 8000), via the source's own AGENT_PORT override
#   3370 Next.js dev (doc: 3000); every Copilot Runtime route lives inside it (/api/copilotkit*), reaching the agent via AGENT_URL
# Keys: backend/.env (ANTHROPIC_API_KEY, CLAUDE_MODEL optional) and frontend/.env.local (OPENAI_API_KEY,
# CPK_INTELLIGENCE_API_KEY); see .env.example. A missing file starts the servers without keys.
cd "$(dirname "$0")"
mkdir -p logs
(cd backend && AGENT_PORT=8490 ENABLE_CLAUDEAI_MCP_SERVERS=false npx tsx src/agent-server.ts > ../logs/agent-8490.log 2>&1) &
(cd frontend && AGENT_URL=http://localhost:8490 NODE_OPTIONS=--max-old-space-size=4096 npx next dev --port 3370 > ../logs/next-3370.log 2>&1) &
wait
