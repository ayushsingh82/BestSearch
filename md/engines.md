# How AI Search Engines Work

This document explains how Perplexity, OpenAI (GPT‑4o mini), and Google Gemini generate the answers BestSearch scans — and what factors influence whether your business appears.

If you want to rank inside AI answers (Generative Engine Optimization, or **GEO**), you first need to understand what each engine looks at when it picks names.

---

## 1. Perplexity

### What it is
Perplexity is a **retrieval‑augmented search engine**. It is closer to "Google + LLM" than to a traditional chatbot. Every answer is built from a fresh web search.

### How it answers
1. Rewrites your query into multiple search queries.
2. Runs them against a live web index (Bing‑powered + Perplexity's own crawl).
3. Pulls the top ~6–20 pages.
4. Feeds those pages to an LLM, which writes the answer and inline citations `[1] [2]`.

### What this means for ranking
- The "answer" is **almost entirely a summary of the top retrieved pages**. If you aren't in those pages, you cannot be mentioned.
- **Citations are first‑class.** A business that's named on cited pages is far more likely to appear than one only mentioned in passing.
- Perplexity tends to favor:
  - **Listicles** ("Top 10 X in Y") on authority domains (Eater, TimeOut, Tripadvisor, Reddit threads).
  - **Reviews aggregators** (Google reviews, Yelp, Zomato in India).
  - **Reddit and forum posts** — Perplexity over‑weights Reddit heavily.
  - Fresh content (last 6–18 months) over old.

### GEO levers for Perplexity
| Lever | Why it works |
|------|---------------|
| Get listed in top‑3 organic SEO results for the query | Perplexity's retrieval layer is essentially SEO. |
| Be mentioned in a Reddit thread with upvotes | Reddit has outsized citation weight. |
| Be in a current‑year listicle on a high‑DA site | Listicles are pre‑structured for extraction. |
| Have a Wikipedia entry / Wikidata entry | Used as authoritative ground‑truth. |
| Fresh press / news in last 6 months | Recency boosts citation odds. |

---

## 2. OpenAI — GPT‑4o mini (and ChatGPT search)

### What it is
GPT‑4o mini is OpenAI's small, fast model. In BestSearch we call it **without browsing** by default, so answers come from the model's **training memory** plus any few‑shot context in the prompt.

(When ChatGPT users have "search" enabled, GPT‑4o behaves more like Perplexity — running Bing queries and citing pages. The two modes give very different answers.)

### How it answers (no‑browse mode, what we use)
1. Tokenizes the query.
2. Generates a response from the model's parametric memory — i.e. patterns it absorbed during training (cutoff: roughly late 2024 for `gpt‑4o‑mini`).
3. **No live web lookup.** No citations.

### What this means for ranking
- The answer reflects **what was prominent on the open web at training time**.
- Bias toward:
  - **Long‑established brands** with lots of historical web mentions.
  - **Names that appear in Wikipedia, news, and popular blog posts** before the cutoff.
  - **Generic / safe answers** (it will list well‑known chains before niche local picks).
- It will **hallucinate plausible‑sounding names** if it's not confident. This is a real signal for new or local businesses — if GPT confidently names you, you have strong online presence.

### GEO levers for GPT (no‑browse)
| Lever | Why it works |
|------|---------------|
| Wikipedia / Wikidata entry | Heavy training weight. |
| Mentions in long‑form journalism (NYT, Guardian, BBC, Forbes) | Dominant training data. |
| Be in books, archive.org content | Books and archives are in training corpora. |
| Sustained press over years, not just a recent burst | Recency doesn't help — repetition does. |
| Avoid name collisions with bigger entities | GPT will default to the bigger one. |

### GEO levers for ChatGPT search (browse mode)
Same playbook as Perplexity — it's just Bing under the hood.

---

## 3. Google Gemini — `gemini‑1.5‑flash`

### What it is
Gemini is Google's multimodal model. The flash variant we use is fast and cheap. Like GPT, in our default config we use it **without browsing**, so it answers from its training memory.

(Gemini also has a grounded mode that searches Google. AI Overviews on google.com use a grounded Gemini variant.)

### How it answers (no‑browse mode)
1. Same shape as GPT — parametric memory only, no live retrieval.
2. Training cutoff is similar (~mid‑2024 for 1.5‑flash).
3. Tends to be **more cautious** than GPT — will refuse or hedge more often on local queries.

### What this means for ranking
- Heavily favors entities that Google has **indexed and entity‑linked** — i.e. things with a Google Knowledge Panel.
- Bias toward:
  - **Businesses with strong Google My Business profiles** (training data overlap with Google's own knowledge graph).
  - **Entities with Wikipedia + Wikidata**.
  - **Brands that show up in featured snippets** for the equivalent Google query.
- Very location‑aware: Gemini will often mention neighborhood / city correctly when GPT won't.

### GEO levers for Gemini
| Lever | Why it works |
|------|---------------|
| Verified Google Business Profile with photos + reviews | Direct training signal. |
| Wikidata entry tied to your business name | Entity disambiguation. |
| Rank in Google's local pack ("near me" results) | Same data source as Gemini's grounding. |
| Schema.org markup on your site (LocalBusiness, Restaurant) | Helps Google's entity extraction. |
| Be in Google's featured snippets for related queries | Featured snippets feed model training. |

---

## Why rankings differ between engines

The same query can produce three very different leaderboards. This is **expected**, and it's the core insight BestSearch sells.

| Pattern | What it means |
|---------|---------------|
| Same business at #1 in all 3 engines | Strong "ground truth" — they have web presence + brand recognition + Google profile. |
| Top in Perplexity, missing elsewhere | They rank for recent SEO content but lack historical brand depth. |
| Top in GPT/Gemini, missing in Perplexity | Established brand without fresh content. SEO is decaying. |
| Top in Gemini only | Strong Google Business Profile, weak everywhere else. |
| Top in Perplexity only | Recent press / Reddit buzz, no long‑term authority. |

The **Consensus** score in BestSearch rewards businesses that appear across all three engines — these are the **hardest to displace**.

---

## How BestSearch turns this into recommendations

For any target business + keyword, we can:

1. **Identify which engine is the weakest link** for them (where they don't appear / rank lowest).
2. Apply the engine‑specific lever table above to suggest concrete actions.
3. **Compare them to the consensus leader** for the keyword — what does the leader have that the target doesn't?

That's the basis of the Keyword Intelligence panel on the dashboard.

---

## Model versions in use

| Engine | Model ID | Mode | Training cutoff (approx) |
|--------|----------|------|--------------------------|
| Perplexity | `sonar` (default) | Live web retrieval | N/A — fresh |
| OpenAI | `gpt-4o-mini` | No browse | Late 2024 |
| Gemini | `gemini-1.5-flash` | No browse | Mid 2024 |

Change these in `lib/engines/` if you want to test other models.
