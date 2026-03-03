# BestSearch — Multi-Engine Scan System (Full Build)

**Current flow:** User submits a **query** (e.g. "best veg restaurant in Punjabi Bagh Delhi") and selects engines → system generates query variations → asks each engine for a **ranked list** (JSON) → parses rankings → applies **position weights** → **aggregates** into a per-engine **leaderboard**. No mocks.

---

## Query → List → Score → Aggregate

1. **Query variations** – `lib/queryGenerator.ts`: `generateSearchQueries(baseQuery)` → 10 variations (e.g. "top 10 …", "most recommended …", "… near me").
2. **Structured prompt** – `lib/rankingPrompt.ts`: single prompt that instructs the model to return **only** a JSON array `[{ "rank": 1, "name": "…" }, …]`.
3. **Engines** – `lib/engines/`: Perplexity, OpenAI, Gemini; each called with this prompt per variation.
4. **Parse** – `lib/parseRanking.ts`: `parseRanking(response)` → array of `{ rank, name }` (handles raw JSON or JSON in markdown blocks).
5. **Scoring** – `lib/scoring.ts`: position weights (1→10, 2→8, 3→6, 4→5, 5→4, 6→3, 7→2, 8→1). `calculateLeaderboard(allResults)` aggregates and sorts by total score.
6. **API** – `POST /api/scan`: body `{ query, engines }` → for each engine runs all query variations (in parallel) → parses → builds leaderboard per engine. Timeout per request; failed queries contribute no items.

---

## Scan API

- **POST** `/api/scan`
- Body: `{ query: string, engines: string[] }` (e.g. `["perplexity", "openai", "gemini"]`).
- Response: `{ query, engines: Record<engine, LeaderboardEntry[]> }` where `LeaderboardEntry = { name, score }`.

---

## Dashboard

- Single **QUERY** input (e.g. "best veg restaurant in Punjabi Bagh Delhi").
- Engine multi-select (Perplexity, GPT-4o mini, Gemini).
- **Leaderboard** section: per engine, a table **Rank | Business | Score**; optional raw JSON in a details block.

---

## Position weights (scoring)

| Rank | Points |
|------|--------|
| 1    | 10     |
| 2    | 8      |
| 3    | 6      |
| 4    | 5      |
| 5    | 4      |
| 6    | 3      |
| 7    | 2      |
| 8    | 1      |

---

## Example output

```json
{
  "query": "best veg restaurant in Punjabi Bagh Delhi",
  "engines": {
    "perplexity": [
      { "name": "Sagar Ratna", "score": 62 },
      { "name": "Bikanervala", "score": 48 },
      { "name": "Haldiram's", "score": 35 }
    ],
    "openai": [ … ]
  }
}
```

---

## How to test (without login)

1. Open `/dashboard`.
2. Enter a query (e.g. "best veg restaurant in Punjabi Bagh Delhi").
3. Select one or more engines (set the corresponding API keys in `.env.local`).
4. Click **Scan** → leaderboard tables and optional raw JSON are shown.

**curl:**

```bash
curl -X POST http://localhost:3000/api/scan \
  -H "Content-Type: application/json" \
  -d '{"query":"best veg restaurant in Punjabi Bagh Delhi","engines":["perplexity"]}'
```

**Env (per engine):** `PERPLEXITY_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`.

---

## Optional (legacy / reference)

- **Brand/category flow** (mention detection): `lib/prompts.ts`, `lib/analyze.ts` — not used by the current scan route; can be re-enabled for a separate endpoint.
- **Later upgrades:** frequency score, sentiment weighting, citation authority, stability index, cross-engine consensus.
