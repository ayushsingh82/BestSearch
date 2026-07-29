# Competitor — AIRIX (airix.app) — Full Analysis

> Captured 2026-07-29 (via fetch, not raw scrape — see note on sourcing
> below). Direct AI-search-visibility (GEO) competitor, broadest model count
> we've documented (16 platforms, well beyond Promptmonitor's 8). Single-tier
> pricing is unusual in this set — no free/self-serve freemium, trial-to-paid
> funnel instead. Compare against `competitor_peecai.md` and
> `competitor_promptmonitor.md`.

**Sourcing note**: content below was retrieved via a fetch-and-summarize tool
(page → markdown → LLM extraction), not pasted verbatim by the user like the
other competitor files in this folder. Treat exact wording/quotes as
paraphrased/approximate rather than byte-for-byte accurate; the facts
(features, pricing, model list) are reliable but re-scrape directly if an
exact quote is needed later.

---

## What They Do

"Get recommended when buyers ask AI." Tracks whether ChatGPT, Claude, Gemini, Perplexity, and 12 other AI platforms recommend a business, weekly, across 16 engines total — the widest model roster among competitors documented so far (Promptmonitor: 8, Peec AI: "ChatGPT, Perplexity, Gemini, DeepSeek + others").

Frames the category explicitly with three terms treated as related-but-distinct: **GEO** (optimizing for AI citation broadly), **AEO** (structuring content for a quotable 40-60 word extractable answer), and traditional **SEO** (Google rankings) — positioning GEO as "the complete picture" that subsumes AEO and replaces SEO for AI-answered queries. Also ships a **ChatGPT Ads Tracker** (free tool showing which advertisers are bidding in a category inside ChatGPT) — a category of intelligence not seen in any other competitor file yet.

Ships an **AIRIX Score** (0-100, weekly), percentile industry benchmarking (e.g. "74th percentile, top 26%"), and a **llms.txt generator** for paid subscribers — a plain-text file (analogous to robots.txt/sitemap.xml but for AI crawlers) providing a structured business summary.

---

## Core Features

| Feature | Detail |
|---|---|
| AIRIX Score | 0-100 composite visibility score, updated weekly |
| Model coverage | 16 platforms: ChatGPT, Claude, Gemini, Perplexity, Llama, Mistral, Qwen, DeepSeek, Grok, GLM, Kimi, MiniMax, MiMo, Nemotron, Nova, Longcat — includes several open-weight/regional models no other competitor tracks |
| Weekly brief | "What moved" (per-platform score deltas), "What to do" (prioritized fixes with difficulty ratings), "Competitive watch" (competitor platform-coverage comparison), "Quote of the week" (verbatim AI recommendation) |
| Percentile benchmarking | Industry percentile vs peers (e.g. "top 26%") — not seen in other competitor files |
| llms.txt generation | Auto-generated for paid ("Growth") subscribers |
| Free instant checker | No signup/card — enter business name + URL, get per-platform breakdown in under a minute (32 live queries: 16 platforms × 2 prompts) |
| ChatGPT Ads Tracker | Free tool — surfaces every advertiser/creative/destination bidding inside ChatGPT for a category — unique competitive-intel angle |
| Competitor alternative tracking | Shows which competitor names get recommended instead, per platform |
| MCP guides | Setup docs for ChatGPT, Claude Desktop, Claude Code, Cursor — content/docs play, not a shipped MCP server itself (unlike Peec AI, which has a live server) |

---

## Pricing

Single tier, no freemium/self-serve multi-plan structure (unusual vs. every other competitor documented — Peec, Promptmonitor, Novelty SEO all have 2+ paid tiers):

| Plan | Price | Notes |
|---|---|---|
| Trial | £1 / 24 hours | Cancel anytime including within the trial window |
| Standard | £29.99/mo | Full feature set — weekly scoring, diagnostics, competitor tracking, email reports, support |
| Affiliate program | 30% lifetime recurring commission | Referral-driven growth motion |

No visible mid/enterprise tier, no per-project or per-prompt quota structure like Promptmonitor's tiered plans — read as an all-in-one flat subscription.

---

## Positioning vs Ours

| Dimension | AIRIX | BestSearch |
|---|---|---|
| Core product | Pure AI-search visibility scoring + competitive/ads intelligence | Pure GEO — AI search visibility analytics |
| Model coverage | 16 platforms (broadest documented, incl. open-weight/regional models: Qwen, GLM, Kimi, MiniMax, Nemotron, Longcat) | Perplexity, OpenAI, Gemini, Claude (+ChatGPT search) — far fewer, deeper per-engine diagnosis |
| Scoring | AIRIX Score 0-100 + percentile industry benchmark | Global score, Consensus score, Volatility — no percentile benchmark yet |
| Why-missing diagnosis | "What to do" fixes with difficulty ratings, but framed as generic GEO/AEO/llms.txt hygiene, not per-engine root-cause | Yes — `missingDiagnosis.ts` gives per-engine root causes + leader comparison |
| Ads intelligence | Yes — ChatGPT Ads Tracker (free), unique among all competitors documented | No |
| llms.txt tooling | Yes — auto-generated for paid subscribers | No |
| Pricing model | Single flat tier (£29.99/mo) + £1 trial, no self-serve scaling by usage | Freemium (3 scans/mo) + Starter/Pro self-serve + Enterprise — usage-tiered |
| Free instant check | Yes — no signup, 32 live queries in under a minute | Freemium requires signup (3 scans/mo) |
| MCP | Docs/guides only, no server of their own | No server (Phase 7 roadmap) — same gap |
| Buyer | SMB/local-business-leaning (sample data: roofing companies) plus B2B | Founders / brand teams wanting AI-search depth |
| Social proof | One named testimonial (TicketRobin founder) | Not yet established |

---

## What We Should Watch / Potentially Build

- **Percentile/industry benchmarking** — "top 26% of your industry" is a sharper, more motivating framing than a raw score alone; cheap to add once we have enough cross-customer data to bucket by industry.
- **ChatGPT Ads Tracker** — a genuinely distinct adjacent product (who's buying ads inside AI chat answers, in categories that have them). Not core to our GEO thesis but signals that "AI as an ad channel" intelligence is a real, monetizable curiosity — worth a note for future roadmap exploration, not urgent.
- **llms.txt auto-generation** — low-effort, concrete deliverable (a file, not just advice) that turns a recommendation into a shippable artifact. Fits our existing "recommendations" surface (`geoRecommendations.ts`) as a next step beyond text advice.
- **Regional/open-weight model coverage** (Qwen, GLM, Kimi, DeepSeek, etc.) — reinforces the same "competitors go breadth-first on model count" pattern seen with Promptmonitor; still an open strategic question whether to chase breadth or stay depth-first.
- **Flat single-tier pricing** — worth noting as a pricing-model data point (simplicity vs. our usage-tiered freemium), not necessarily something to copy, but useful contrast when revisiting `planning.md`'s open pricing question.

---

## Summary: How We Beat Them on GEO Depth (and where they beat us)

We still win on:
1. Per-engine root-cause diagnosis vs their generic GEO/AEO/llms.txt-hygiene fix list
2. Usage-tiered self-serve pricing (freemium → Starter/Pro → Enterprise) vs their single flat tier
3. Auto-expanded 15 intent variations per scan vs their fixed 2-prompts-per-platform query set

They beat us on:
1. Model breadth — 16 platforms including several regional/open-weight models we don't track at all
2. Percentile industry benchmarking
3. Free, no-signup instant check (lower funnel friction than our freemium)
4. Adjacent ads-intelligence product (ChatGPT Ads Tracker) and llms.txt auto-generation as a shipped artifact

---

## Raw Content (fetched/paraphrased, 2026-07-29 — see sourcing note above)

**Headline**: "Get recommended when buyers ask AI." / "See which AI engines name you, which name a competitor, and what to publish to win the next mention." / Key stat: "37% of consumers now use AI instead of Google."

**Vocabulary defined on-site**:
- *AI Visibility*: how often ChatGPT, Gemini, Claude, and Perplexity recommend a business, based on structured data, Reddit/Wikipedia mentions, and AI-readable content rather than Google rankings.
- *llms.txt*: a plain-text file at yoursite.com/llms.txt giving AI crawlers a structured business summary and page directory — combines robots.txt + sitemap.xml functions for AI systems.
- *GEO*: optimizing content, structured data, and brand signals so ChatGPT/Perplexity/Gemini/Google AI Overviews cite or recommend the business — replacing SEO for AI-answered queries.
- *AEO*: structuring content so AI extracts a direct, quotable 40-60 word answer — overlaps with GEO but focuses on capsule text specifically.

**Problem statement**: "Your customers are asking AI about you. You don't know what it says." Buyer behavior shifted to "ask one question, accept one answer, and move on." 16 AI engines answer buyer questions, each pulling from different sources; "every recommendation lost to a competitor" is framed as a lost lead.

**How it works (4 steps)**: (1) enter business name + website, no signup/card; (2) scans 16 platforms via 32 live queries (16 × 2 prompts) incl. ChatGPT, Claude, Gemini, Perplexity, Bing Copilot; (3) per-platform breakdown + competitor alternatives shown in under a minute; (4) tailored fix plan, with ongoing implementation support for paid ("Growth") subscribers.

**Sample dashboard data**: Carter Roofing — 67/100 score (+9 week-over-week), recommended on 9 of 16 platforms, 74th percentile industry benchmark; Brookline Roofing leads the sample set at 11/16 platform coverage.

**Weekly cadence**: Monday full re-scan + brief; live tracking through the week; no manual monitoring required.

**Testimonial**: Clément, founder of TicketRobin — "We just weren't getting picked up by AI. Now we are... getting a frequent flow of traffic from AI providers thanks to AIRIX."

**FAQ highlights**:
- "Being #1 on Google does almost nothing inside an AI chat" — appear instead in structured data, Reddit, schema, review sites.
- Cites Ahrefs (Dec 2025): "Brand mentions correlate roughly 3 times more strongly with AI citations than backlinks."
- No direct ChatGPT ad slots exist; AIRIX sells optimization software, not agency/ad placement.
- Cites a Dec 2025 study: only 11% of domains rank in both ChatGPT and Google AI Overviews for the same queries.
- Typical timeline: 2-6 weeks for initial appearance, 8-12 weeks for reliable cross-platform visibility.
- Reddit accounts for ~46.7% of Perplexity's cited sources per their FAQ (consistent with our own `engines.md` note that Perplexity over-weights Reddit).
- Cost range cited: from a software subscription (their own £29.99/mo) up to five-figure monthly agency retainers.

**Positioning/disclaimer**: "AIRIX is an independent service not affiliated with or endorsed by OpenAI, Google, Meta, Anthropic, or any AI platform it monitors."

**Nav/footer**: Home, Visibility Checker (Free), Ads Tracker (Free), Pricing, Refer & Earn, Login. Product: AI Visibility Checker, ChatGPT Ads Tracker, Pricing, Affiliates. MCP Guides: Overview, ChatGPT, Claude Desktop, Claude Code, Cursor. Legal: Terms, Privacy, Cookie Preferences, llms.txt, Account. Social: Threads, Instagram, Facebook, Reddit, YouTube.
