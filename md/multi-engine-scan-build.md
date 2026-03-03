# BestSearch — Multi-Engine Scan System (Full Build)

**Goal:** User submits `{ brand, category, engines }` → system generates prompts → loops engines → calls real APIs → detects mentions/rank → aggregates → returns structured analytics. No mocks.

---

## 1. Prompt Generator (`lib/prompts.ts`)

- `PromptCluster`: `"commercial" | "comparison" | "review"`
- `generatePrompts(brand, category)` → `{ text, cluster }[]` (10 prompts across clusters)

---

## 2. Engine Wrappers (`lib/engines/`)

- **Perplexity** – `POST https://api.perplexity.ai/chat/completions`, model `sonar-medium-online`, `PERPLEXITY_API_KEY`
- **OpenAI** – `openai.chat.completions.create`, model `gpt-4o-mini`, `OPENAI_API_KEY`
- **Gemini** – `POST generativelanguage.googleapis.com/.../gemini-pro:generateContent`, `GEMINI_API_KEY`

---

## 3. Engine Selector (`lib/engines/index.ts`)

- `runEngine(engine, prompt)` → `Promise<string>` (switch on engine name).

---

## 4. Response Analyzer (`lib/analyze.ts`)

- `analyzeResponse(text, brand)` → `{ mentioned, rank }` (case-insensitive brand check, rank = first line index 1-based).

---

## 5. Scan API (`app/api/scan/route.ts`)

- **POST** body: `{ brand, category, engines: string[] }`
- Generate prompts → for each engine run prompts **in parallel** (`Promise.all`) → analyze each → per-engine: `mentions`, `mentionRate`, `avgRank`, `score = mentionRate * (1/avgRank) * 100`
- Response: `{ brand, category, engines: Record<engine, stats>, combinedScore }`

---

## 6. Dashboard UI

- Engine multi-select (Perplexity, GPT-4o, Gemini)
- Brand + Category inputs, Scan button
- Display: combined score, per-engine scores, optional raw results

---

## 7. Parallel Execution

- Per engine: `Promise.all(prompts.map(p => runEngine(engine, p.text)))` then map to `analyzeResponse`.

---

## 8. Example Output

```json
{
  "brand": "Nike",
  "category": "Sneakers",
  "engines": {
    "perplexity": { "mentions": 8, "mentionRate": 80, "avgRank": 1.5, "score": 42.1 },
    "openai": { "mentions": 6, "mentionRate": 60, "avgRank": 2, "score": 35.8 },
    "gemini": { "mentions": 7, "mentionRate": 70, "avgRank": 1.8, "score": 38.4 }
  },
  "combinedScore": 38.76
}
```

---

## How to Test (without login)

**From the dashboard**

1. Open `/dashboard` (auth is skipped for testing).
2. Enter Brand (e.g. Nike), Category (e.g. Sneakers).
3. Select one or more engines (ensure corresponding API keys are in `.env.local`).
4. Click Scan → `POST /api/scan` is called → combined score and per-engine breakdown are shown.

**From the API (curl)**

```bash
curl -X POST http://localhost:3000/api/scan \
  -H "Content-Type: application/json" \
  -d '{"brand":"Nike","category":"Sneakers","engines":["perplexity"]}'
```

Only include engines for which you have set the API key; the API returns a 500 with a clear message if a key is missing.

**Required env (per engine):**

- Perplexity: `PERPLEXITY_API_KEY`
- OpenAI: `OPENAI_API_KEY`
- Gemini: `GEMINI_API_KEY`
