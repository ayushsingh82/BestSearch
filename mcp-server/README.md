# bestsearch-mcp-server

MCP server exposing BestSearch's GEO visibility primitives to Claude, ChatGPT
agents, and any MCP-compatible client. It's a thin client over the BestSearch
HTTP API — no direct database access, no duplicated scoring logic.

## Tools

- **`track_visibility`** — scan a query across AI engines (Perplexity, ChatGPT,
  Gemini, Claude) and return the global + consensus leaderboards.
- **`audit_brand`** — run a scan and summarize one brand's position: does it
  appear, its rank, sentiment breakdown (positive/neutral/negative mentions),
  gap to the leader.
- **`get_recommendations`** — given a `scan_id` from either tool above, return
  engine-specific GEO recommendations (Wikidata, Reddit, Schema.org, etc.) to
  close the gap.

A typical agent workflow: call `track_visibility` or `audit_brand` first to get
a `scan_id`, then pass that into `get_recommendations` with the brand you want
outranking tips for.

## Setup

```bash
npm install
cp .env.example .env   # set BESTSEARCH_API_URL (and BESTSEARCH_API_KEY once auth lands)
npm run dev             # runs src/index.ts directly via tsx
```

For a built/production run:

```bash
npm run build
npm start
```

## Wiring into an MCP client

Point your client (Claude Desktop, an agent framework, etc.) at this server
over stdio, e.g. in Claude Desktop's config:

```json
{
  "mcpServers": {
    "bestsearch": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-server/dist/index.js"],
      "env": {
        "BESTSEARCH_API_URL": "https://your-bestsearch-deployment.com"
      }
    }
  }
}
```

## Error handling

Every tool call that hits the BestSearch API wraps failures in a structured
error instead of a bare HTTP status, so a calling agent can decide whether to
retry:

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many requests. Retry in 12s.",
    "retryable": true,
    "retry_after_seconds": 12
  }
}
```

Codes: `QUOTA_EXCEEDED` (HTTP 402 — don't retry, needs a plan upgrade),
`RATE_LIMITED` (429 — retry after `retry_after_seconds`), `NOT_FOUND` (404),
`UNPROCESSABLE` (422), `SERVER_ERROR` / `SERVICE_UNAVAILABLE` (5xx — retryable),
`NETWORK_ERROR` (couldn't reach the API at all — retryable), `BAD_REQUEST` (4xx
— fix the arguments, don't retry as-is).

## Status / what's not here yet

Per-agent auth scoping isn't enforced server-side yet — `BESTSEARCH_API_KEY` is
sent as `x-api-key` on every request but the BestSearch API doesn't check it
yet. See `my-app/planning.md` Phase 7 for the rest of the developer-tier
roadmap (per-scan billing, audit log, etc.).
