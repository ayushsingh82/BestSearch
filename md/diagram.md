# BestSearch — Workflow Diagram & File Map

This doc shows the **scan pipeline** from user query to dashboard, and which files implement each step.

---

## High-level workflow

```mermaid
flowchart TB
    subgraph input[" "]
        A[User Query + Engines]
    end

    subgraph expansion["Query expansion"]
        B[generateQueryVariations]
    end

    subgraph executor["Scan executor"]
        C[For each query × engine]
        D[buildRankingPrompt]
        E[runEngine]
    end

    subgraph extract["Entity extraction"]
        F[extractEntities]
    end

    subgraph aggregate["Scoring & consensus"]
        G[calculateGlobalScore]
        H[calculateConsensusLeaderboard]
        I[buildPerEngineLeaderboards]
    end

    subgraph output[" "]
        J[Response: global, consensus, per-engine]
        K[Optional: save to Supabase]
        L[Optional: volatility]
    end

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    F --> H
    F --> I
    G --> J
    H --> J
    I --> J
    J --> K
    K --> L
```

---

## Step-by-step with files

| Step | What happens | Files |
|------|----------------|-------|
| **1. Request** | API receives `{ query, engines }` | `app/api/scan/route.ts` |
| **2. Query expansion** | Base query → up to 12 intent-based variations (commercial, comparison, local, review, list) | `lib/queryExpansion.ts` → `generateQueryVariations()` |
| **3. Scan loop** | For each variation, for each engine: build prompt and call AI | `lib/scanExecutor.ts` → `runScan()` |
| **3a. Prompt** | Build “return JSON only” prompt per query | `lib/rankingPrompt.ts` → `buildRankingPrompt()` |
| **3b. Engine call** | HTTP call to Perplexity / OpenAI / Gemini | `lib/engines/index.ts` → `runEngine()`; `lib/engines/perplexity.ts`, `openai.ts`, `gemini.ts` |
| **4. Entity extraction** | From each raw AI response: parse JSON or regex (numbered/bullet lists) → `{ name, rank }[]` | `lib/entityExtractor.ts` → `extractEntities()`; uses `lib/parseRanking.ts` for JSON |
| **5. Global scoring** | Normalize names, apply rank weights (1→10 … 10→1), engine bonus (Perplexity +2, etc.), aggregate → global leaderboard | `lib/globalScoring.ts` → `calculateGlobalScore()` |
| **6. Consensus** | Per entity: mentions × engines_count × average_rank_score → consensus leaderboard | `lib/consensusEngine.ts` → `calculateConsensusLeaderboard()` |
| **7. Per-engine leaderboards** | From same extracted entities, score per engine → one leaderboard per engine | `app/api/scan/route.ts` → `buildPerEngineLeaderboards()` |
| **8. Response** | Return global_leaderboard, consensus_leaderboard, engines, query_variations_used, total_queries_run, total_responses, debug_responses | `app/api/scan/route.ts` |
| **9. Persistence** | Insert scan + scan_results (leaderboard + raw_responses per engine) | `app/api/scan/route.ts` + `lib/supabase/server.ts` |
| **10. Volatility** | Last N scans for same query → rank movement variance → volatility_index + stability_label, update scan row | `lib/volatility.ts` → `computeAndUpdateVolatility()` |
| **11. Dashboard** | Tabs (Global, per-engine, Consensus), tables, trend chart, engine comparison, debug panel | `app/dashboard/page.tsx` |

---

## Data flow (simplified)

```
User Query ("best veg restaurant Punjabi Bagh")
         │
         ▼
┌─────────────────────┐
│ queryExpansion.ts   │  → [ "best …", "top 10 …", "… near me", … ]  (max 12)
└─────────────────────┘
         │
         ▼
┌─────────────────────┐     ┌──────────────────────┐
│ scanExecutor.ts     │────▶│ rankingPrompt.ts     │  → prompt text
│ runScan()           │     │ buildRankingPrompt() │
└─────────────────────┘     └──────────────────────┘
         │
         ▼
┌─────────────────────┐     ┌──────────────────────┐
│ engines/*.ts        │────▶│ Perplexity / OpenAI  │  → raw ai_response
│ runEngine()         │     │ / Gemini API         │
└─────────────────────┘     └──────────────────────┘
         │
         ▼
┌─────────────────────┐     ┌──────────────────────┐
│ entityExtractor.ts  │────▶│ parseRanking.ts      │  (if JSON)
│ extractEntities()   │     │ (or regex fallback)  │
└─────────────────────┘     └──────────────────────┘
         │
         ▼
    { engine, entities }[]   (one entry per response)
         │
         ├──────────────────────────────────────────┐
         ▼                                          ▼
┌─────────────────────┐                    ┌─────────────────────┐
│ globalScoring.ts    │                    │ consensusEngine.ts  │
│ calculateGlobalScore│                    │ calculateConsensus… │
└─────────────────────┘                    └─────────────────────┘
         │                                          │
         ▼                                          ▼
   global_leaderboard                        consensus_leaderboard
   (name, score, mentions, engines)          (name, consensus_score, engines_count)
         │                                          │
         └──────────────────┬───────────────────────┘
                            ▼
                   app/api/scan/route.ts
                   → buildPerEngineLeaderboards() → engines[]
                            │
                            ▼
                   Response + optional DB + volatility
                            │
                            ▼
                   app/dashboard/page.tsx  (tabs, tables, charts, debug)
```

---

## File reference

| File | Role |
|------|------|
| `app/api/scan/route.ts` | Entry: validate input, run pipeline, build per-engine leaderboards, return JSON, optional Supabase + volatility |
| `lib/queryExpansion.ts` | Generate up to 15 query variations (5 intents), dedupe, limit 12 used in executor |
| `lib/scanExecutor.ts` | Loop: variations × engines; call buildRankingPrompt + runEngine; return `{ query, engine, ai_response, timestamp }[]` |
| `lib/rankingPrompt.ts` | Build single prompt: “return only JSON array [{ rank, name }]” |
| `lib/engines/index.ts` | `runEngine(engine, prompt)` → delegates to Perplexity / OpenAI / Gemini |
| `lib/engines/perplexity.ts` | Perplexity API call |
| `lib/engines/openai.ts` | OpenAI API call |
| `lib/engines/gemini.ts` | Gemini API call |
| `lib/entityExtractor.ts` | Extract `{ name, rank }[]` from raw text (JSON via parseRanking, else regex) |
| `lib/parseRanking.ts` | Parse JSON / code-block to `RankItem[]` |
| `lib/globalScoring.ts` | Rank weights + engine bonus → global leaderboard (name, score, mentions, engines) |
| `lib/consensusEngine.ts` | mentions × engines_count × avg_rank_score → consensus leaderboard |
| `lib/volatility.ts` | Compare last scans for same query → volatility_index, stability_label |
| `lib/supabase/server.ts` | Server Supabase client for scan/scan_results insert and volatility update |
| `app/dashboard/page.tsx` | UI: query input, engines, Global / engine / Consensus tabs, trend chart, engine comparison, debug panel |

---

## Legacy / unused in current pipeline

- `lib/queryGenerator.ts` — Old 10 static variations; replaced by `queryExpansion.ts`.
- `lib/prompts.ts` — Brand/category prompts; not used in query-based scan.
- `lib/analyze.ts` — Mention detection for brand; not used in entity + scoring pipeline.
- `lib/scoring.ts` — Old per-engine aggregation; global + per-engine now in route + globalScoring.
- `lib/consensus.ts` — Old consensus formula; replaced by `consensusEngine.ts` for this pipeline.
