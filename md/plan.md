**bestSearch 8-Week MVP → €50K MRR**

> **Start here:** For a stripped-down 5–7 day build order (auth → Perplexity scan → score → dashboard → Stripe), see **[final-execution-plan.md](./final-execution-plan.md)**. No extra engines or complexity until the core flow works.

---

## 🚀 2-Week Ultra-Lean MVP (Perplexity Only)

```text
Week 1 [Frontend + Core]
├── Next.js 15 + Tailwind + Supabase auth
├── Landing page (copy from hero section)
├── /api/scan-brand → Perplexity API → basic parser
└── Score dashboard (SOV + Trust Index)

Week 2 [Intelligence Layer]  
├── 5× Intent clusters (100 prompts total)
├── Sentiment parser (3-tier)
├── Authority weights (top 100 domains)
├── Stripe €89/mo + 7-day trial
└── LAUNCH: 5 beta customers
```

---

## 🏗️ Full 8-Week Production Plan

```mermaid
gantt
    title bestSearch Multi-Engine Rollout
    dateFormat  YYYY-MM-DD
    section Phase 1
    Next.js + Supabase     :done, f1, 2026-03-02,14d
    Perplexity API Wrapper :done, f2, 2026-03-09,7d  
    Basic Parser           :active, f3, 2026-03-16,7d
    section Phase 2
    Prompt Clusters        :f4, 2026-03-23,7d
    ChatGPT Integration    :f5, 2026-03-23,7d
    Dashboard v1           :f6, 2026-03-30,7d
    section Phase 3
    Gemini + Claude        :f7, 2026-04-06,7d
    Drift Monitoring       :f8, 2026-04-06,7d
    Stripe + Multi-tenant  :f9, 2026-04-13,7d
    section Phase 4
    Beta Launch (10 users) :milestone, beta, 2026-04-20,1d
```

---

## 🔧 Tech Stack + Costs

| Component | Tool         | Monthly | Notes                          |
|----------|--------------|---------|--------------------------------|
| Frontend | Next.js 15   | $20     | Vercel, SEO optimized          |
| Database | Supabase Pro | $25     | Real-time + auth               |
| Queue    | Upstash Redis| $10     | Rate limiting                  |
| AI APIs  | Perplexity + OpenAI | $100 | 10K prompts/day            |
| Billing  | Stripe       | 2.9%    | €89→€799 tiers                 |
| **Total**|              | **$155/mo** | **100x ROI @ 10 customers** |

---

## 🎯 Engine Integration Priority

```mermaid
graph TD
    A[Perplexity<br/>Week 2<br/>$5/1K<br/>Structured Citations] --> B[ChatGPT<br/>Week 3<br/>$2.50/1K<br/>Source Cards]
    B --> C[Claude<br/>Week 4<br/>$3/1K<br/>Markdown Links]
    C --> D[Gemini<br/>Week 4<br/>$0.35/1K<br/>Free Tier]
    
    E[2-Week MVP] --> A
    F[Full Launch] --> D
```

---

## 📊 Intelligence Engine (Week 3 Critical)

```javascript
// /lib/intelligence.js - Copy to Cursor
const PROMPT_CLUSTERS = {
  commercial: ['best {product} 2026', 'top {category} tools'],
  comparison: ['{brand} vs {competitor}', '{brand} alternatives'],
  reviews: ['{brand} review 2026', '{product} honest opinion']
}

const AUTHORITY_WEIGHTS = {
  'wikipedia.org': 2.5,
  'nytimes.com': 1.8,
  'reddit.com': 0.4
}

function calculateMetrics(response, brand) {
  return {
    share_of_voice: mentions / total_mentions,
    trust_index: avg_position * authority_weight * sentiment,
    prompt_coverage: covered_intents / total_intents
  }
}
```

---

## 📈 Dashboard Wireframes

```text
🏆 bestSearch Intelligence Platform

[Brand: Nike] [Category: Footwear] [Last Scan: 2h ago]

AI Share of Voice™: 43.5% ← +2.1% WoW    [vs Adidas: +12% lead]
AI Trust Index™: 78/100                    [Wikipedia ↑, Reddit ↓]

Intent Coverage:
Commercial ●●●○○ 67%    Comparison ●●○○○ 32%
Reviews ●●●●○ 84%       Problem-solving ●○○○○ 18%

Engine Breakdown:
Perplexity ●●●○○ 23%    ChatGPT ●●○○○ 19%
Claude ●●●○○ 21%        Gemini ●○○○○ 15%

⚠️ Alerts: "Adidas gained +8% in reviews"
[Rescan All] [Set Slack Alerts] [Export CSV]
```

---

## 🚨 ToS Compliance Framework

```javascript
// Rate limiting - NON NEGOTIABLE
const USER_LIMITS = {
  perplexity: 10,  // scans/day
  chatgpt: 50,
  gemini: 5,
  claude: 8
}

const QUEUE_DEFENSE = {
  ttl: '15m',
  stagger: '30s',
  human_variation: true,
  research_only: true
}
```

---

## 💰 Go-to-Market

```text
Week 2: Launch Perplexity MVP → 5 beta users @ €89
Week 4: Full 4-engine → 20 customers @ €89-199  
Week 8: Agency partnerships → €50K MRR

Acquisition:
- SEO: "AI visibility checker"
- Founders: HN, Twitter, LinkedIn
- Agencies: "White-label GEO platform"
```

---

## 🎪 Cursor Starter Commands

```bash
# 1. Project skeleton (5min)
npx create-next-app@latest bestsearch --typescript --tailwind --app

# 2. Supabase setup (10min)
npx supabase init && supabase start

# 3. Perplexity MVP endpoint (20min)
curl -X POST /api/scan-brand \
  -d '{"brand": "Nike", "prompts": ["best sneakers 2026"]}'
```

---

## 🚀 Success Metrics (Week 8)

```text
✅ 10 paying customers = €890 MRR
✅ 80% trial → paid conversion
✅ 73% D7 dashboard retention  
✅ <5min time-to-first-score
✅ 95% parser accuracy
```

---

## 🧠 Intelligence Engine Modules (Strategic Layer)

To make the product an **intelligence platform** (not just a scanner), the build plan assumes four core modules inside an `/intelligence-engine` service:

1. **Prompt Cluster Generator**
   - Groups prompts into commercial, comparison, reviews, problem-solving, brand vs category.
   - Owns the 5M+ prompt library and industry-specific templates.

2. **Sentiment & Position Analyzer**
   - Classifies each mention as positive/neutral/negative.
   - Detects recommendation strength and whether the brand is the *primary* answer or just a side mention.

3. **Authority Weight Layer**
   - Applies domain-level weights (Wikipedia, official docs, media, forums, low-signal).
   - Feeds into AI Trust Index™, AI Authority Gap™, and Share of Voice calculations.

4. **Drift Monitoring & Volatility**
   - Re-runs the same prompt sets on a schedule.
   - Computes Algorithm Volatility Score and triggers alerts on major rank/visibility shifts.

These modules sit between “raw AI responses” and the dashboard, and are what make bestSearch defensible and sticky for agencies and CMOs.


