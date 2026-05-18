# BestSearch — Planning & Status

> Living status board. Updated as features land.

The product goal: become the **best GEO platform** — sell two things tied together.
1. **Analytics** — measure where a business appears across AI search engines today.
2. **GEO improvement** — concrete, engine‑specific recommendations to rank higher (and eventually, done‑for‑you execution).

---

## Status legend

- DONE — shipped, working in the current build
- IN PROGRESS — partially built, has visible gaps
- TODO — not started, on the roadmap
- IDEA — captured but not committed

---

## Phase 1 — Core scanner (MVP)

| Feature | Status | Notes |
|---------|--------|-------|
| Multi‑engine scanner (Perplexity, OpenAI, Gemini) | DONE | `lib/scanExecutor.ts` |
| Query expansion (15 intent variations) | DONE | `lib/queryExpansion.ts` |
| Entity extraction (JSON + fallback parsers) | DONE | `lib/entityExtractor.ts` |
| Per‑engine leaderboards | DONE | `app/api/scan/route.ts` |
| Global score (rank weight + engine bonus) | DONE | `lib/globalScoring.ts` |
| Consensus score (mentions × engines × avg rank) | DONE | `lib/consensusEngine.ts` |
| Volatility / stability label | DONE | `lib/volatility.ts` |
| Supabase persistence + scan history | DONE | `supabase/migrations/002` |
| Dashboard with tabs + charts | DONE | `app/dashboard/page.tsx` |
| Free tier (3 scans/month) + Stripe checkout | DONE | `lib/quota.ts`, `lib/stripe.ts` |
| Auth (Supabase email/password) | DONE — bypassed if env missing | `app/login/page.tsx` |

---

## Phase 2 — Keyword Intelligence (the GEO product)

This is the differentiator. Analytics on its own is commodity — recommendations are the moat.

| Feature | Status | Notes |
|---------|--------|-------|
| `md/engines.md` — how each engine works + GEO levers | DONE | Educational anchor for buyers. |
| `lib/keywordInsights.ts` — per‑business aggregate (mentions, engine spread, avg rank, query coverage) | DONE | Powers the panel below. |
| `lib/geoRecommendations.ts` — explain ranking + outranking tips | DONE | Pure heuristics, no API calls. |
| Dashboard "Keyword Intelligence" panel — drilldown per business | DONE | Below the leaderboard tabs. |
| Target business input — track your own brand | DONE | Persists in localStorage; gap analysis surfaces. |
| Outranking recommendations — engine‑specific actions | DONE | Pulled from `geoRecommendations.ts` lever tables. |
| Login error message bug (showed "Something went wrong" for non‑Error rejections) | DONE | Fixed in `app/login/page.tsx`. |

### Still gaps in Phase 2

| Gap | Why it matters |
|-----|----------------|
| TODO — Save target business per user in Supabase, not localStorage | So the brand persists across devices and powers cross‑scan reports. |
| TODO — "Why am I missing?" deep dive when target isn't in any leaderboard | The most painful question for buyers; right now we just say "not found". |
| TODO — Pull actual cited URLs from Perplexity response (it returns them) and surface "who's citing your competitors" | Highest‑leverage GEO action: get listed in those same URLs. |
| TODO — Sentiment / context of mentions, not just rank | Being mentioned as "avoid" hurts. Today we count it as a win. |

---

## Phase 3 — Selling GEO improvement (revenue lever)

Recommendations alone aren't enough — we want to charge for execution.

| Feature | Status | Notes |
|---------|--------|-------|
| TODO — "Done‑for‑you" tier: we run outreach to get you into target listicles | Real GEO business — manual + tooling hybrid. |
| TODO — Wikidata / Wikipedia setup service | Strongest single lever for GPT + Gemini. |
| TODO — Schema.org markup audit + generated snippets | Concrete deliverable, easy to package. |
| TODO — Reddit / forum presence playbook | Highest Perplexity ROI. |
| TODO — Tracked recommendations: "did rank improve after action X?" | Closes the loop, proves the product. |
| TODO — Weekly digest email with rank changes + new opportunities | Retention. |

---

## Phase 4 — Engines & data depth

| Feature | Status | Notes |
|---------|--------|-------|
| TODO — Add Claude (Anthropic) as a 4th engine | More signal, fills the parametric‑memory + browse split. |
| TODO — Add ChatGPT search (browse mode) as separate engine | Different answers than no‑browse GPT — important. |
| TODO — Add Google AI Overviews scraping | Where most consumers will actually see AI answers. |
| TODO — Authority‑weighted scoring (cite domain DA, not just engine) | Better global score. |
| TODO — Geo‑aware scanning (auto‑expand by city / neighborhood) | Local search is most of the demand. |

---

## Phase 5 — Distribution / growth

| Feature | Status | Notes |
|---------|--------|-------|
| TODO — Public "AI visibility report" landing page for sample brands | SEO + lead magnet. |
| TODO — CSV / PDF export of scan + recommendations | Agencies want to deliver to clients. |
| TODO — White‑label dashboard for agencies | Higher ACV. |
| TODO — Slack alerts on rank change | Stickiness. |
| TODO — API access (charge per scan) | Developer tier. |

---

## Cross‑cutting tech debt

| Item | Status | Notes |
|------|--------|-------|
| TODO — Real test coverage on scoring functions | Currently no tests. Easy wins: `globalScoring`, `consensusEngine`, `keywordInsights`. |
| TODO — Rate limiting on `/api/scan` beyond quota | Currently no protection against burst. |
| TODO — Name normalization improvements (handle "The X Restaurant" vs "X Restaurant") | Causes split mentions today. |
| TODO — Cache scan results for the same query within a TTL (e.g. 24h) | Save API spend, faster UX. |
| IDEA — Move scoring to a Postgres function / materialized view | If scan history grows large. |

---

## Open product questions

These aren't bugs — they're decisions that change the shape of the product.

- **Per‑business vs per‑keyword pricing?** Most GEO buyers think in "I'm a restaurant, track my brand across 50 keywords." Quota by keyword could be more natural than by scan.
- **Who is the buyer?** Local SMBs (low ACV, high volume) vs marketing agencies (high ACV, demands white‑label) vs in‑house brand teams (mid ACV, demands deeper analytics). Pick one before building Phase 3.
- **How do we prove ROI?** Tracked recommendations + before/after rank delta is the answer. Until we ship that, churn risk is real.
