# Progress Log

> Chronological, session-by-session log of what actually got done. Where
> `planning.md` is the current-state status board (what's DONE/TODO right
> now), this is the history of how it got there — append a new dated entry
> each session instead of editing old ones. Git log has the diffs; this has
> the reasoning.

---

## 2026-07-17

**Shipped:**
- Added a 5th scan engine, `chatgpt_search` (`lib/engines/chatgptSearch.ts`) — gpt-4o-mini + Responses API `web_search` tool, mirrors ChatGPT's browse mode, returns real citation URLs. Reuses `OPENAI_API_KEY`. Wired into `lib/engines/index.ts` and the dashboard engine picker.
- Completed `.env.example` — it was missing `ANTHROPIC_API_KEY`, `RESEND_API_KEY`/`RESEND_FROM_EMAIL`, `CRON_SECRET` despite the code reading all of them.
- **Landing page copy audit** (screenshotted every page with Playwright to see actual rendered state, not assumptions): found the Features/Bento/Pricing/Comparison/FAQ/FinalCTA sections were advertising a materially different product than what's built — a "Copilot" 6th engine, GA4 + crawler-log revenue attribution, a "5M+ prompt library", GPTBot/Claudebot traffic detection, a real-time "Competitor Battlemap", none of which exist in the codebase. `Pricing.tsx` also had a real bug: Starter and Pro both showed the identical fabricated €89/mo. `Comparison.tsx` was benchmarking BestSearch against Figma/Sketch/Framer (design tools — leftover uncustomized template content).
  - Fixed by replacing fictional claims with real shipped features (why-missing diagnosis, 15 intent variations, global+consensus scoring, volatility tracking), replacing the comparison table's competitors with real ones (Novelty SEO, Peec AI — see below), removing the duplicate price bug and fabricated numbers (real prices aren't in the codebase at all, only opaque Stripe price IDs — dropped specific figures until real ones are set), and adding the Free tier card that was missing from the pricing section entirely despite being the actual self-serve entry point.
- **Competitive research**, saved to `md/`:
  - `md/competitor1.md` — the existing "Competitor 1" analysis was identified as **Novelty SEO** (noveltyseo.com) via a direct scrape match (pricing, MCP tool counts, four-layer framing all matched exactly). Raw scrape appended.
  - `md/competitor_peecai.md` — **Peec AI**, the closest direct competitor found so far (pure AI-search-visibility analytics, no SEO-OS bundling, MCP already live). Biggest gap it surfaces: Sentiment as a trended metric, which we don't have.
  - `md/competitors.md` — **LinkDR**, an AI backlink-outreach tool seen across 3 domains (linkdr.com / aiseotracker.com / seoroast.com — same product, not 3 different ones as initially assumed from the pasted content). Adjacent, not a direct competitor.
- `md/pending.md` — captured 3 feature ideas from a garbled message, each written up with best-effort interpretation + open questions since none were fully specified: post-payment automated email, pay-per-use pricing, and a domain/contact search feature (lowest confidence — could be a sales prospecting tool, a customer-facing "find a contact at this citing domain" feature, or something else entirely).

**Found but not yet acted on:**
- `lib/geo/` (6 files) is dead code — an incomplete "reorganize into lib/geo/ + lib/aeo/" refactor where the AEO half landed and got wired in, but the GEO half never did. Nothing outside `lib/geo/` imports from it. Also `lib/queryGenerator.ts`, `lib/analyze.ts`, `lib/scoring.ts`, `lib/consensus.ts` are unused, superseded by current equivalents. Logged in `planning.md` tech debt, not deleted yet.
- `PUT /api/settings` returns a raw 500 instead of degrading gracefully like `GET /api/settings` does, when Supabase isn't configured / user isn't authenticated. Low severity, only hit in local dev without `.env.local`.
- Real Starter/Pro pricing numbers still needed — landing page currently says "See pricing" as a placeholder.
- `pending.md`'s three feature ideas still need scoping conversations before implementation.

**Process notes for next session:**
- No `.env.local` in this environment — Supabase/Stripe/AI calls degrade gracefully per the app's design, which was confirmed by actually running it, not assumed.
- Screenshotting this app requires driving it with Playwright directly (no `chromium-cli` available in this environment) — `fullPage` screenshots don't stitch correctly here (page appears to use scroll effects that don't respond to `window.scrollTo`), so capture per-`<section>` via `scrollIntoViewIfNeeded()` instead.
