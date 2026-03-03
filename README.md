# BestSearch

> **AI Search Visibility & Analytics** — Measure how your brand performs inside AI-generated answers (Perplexity, ChatGPT, and more).

---

## What is BestSearch?

BestSearch is an **AI visibility intelligence** platform that answers:

- **Are we appearing** in AI answers?
- **How often** are we recommended?
- **Do competitors** rank higher?
- **Is our AI visibility** improving over time?

As consumers use Perplexity and ChatGPT instead of Google for research, brands need a new layer beyond SEO. BestSearch provides that.

---

## The Problem

Search is shifting: **Google → AI answers.**

Brands today don’t know:

- If they’re mentioned in AI responses  
- Where they rank vs competitors  
- Which sources AI cites  
- Whether visibility is going up or down  

BestSearch solves this with scans, scoring, and a clear dashboard.

---

## How It Works

| Step | What happens |
|------|-------------------------------|
| **1. Input** | User enters **Brand** (e.g. Nike) and **Category** (e.g. Sneakers). |
| **2. Prompts** | BestSearch generates query clusters: commercial (*best sneakers*, *top running shoes 2026*), comparison (*Nike vs Adidas*), review (*Nike review 2026*). |
| **3. Scan** | For each prompt we query the AI engine (Perplexity first), detect brand mentions, rank, and extract citations. |
| **4. Score** | We compute **AI Visibility Score™** and related metrics, then store and display them. |

### Score formula

```ts
Visibility Score = (mentions / total_prompts) × (1 / avg_rank) × 100
```

**Additional metrics:** Mention Rate %, Average Rank, Intent Coverage, Share of Voice, Top Cited Domains, Visibility Trend vs previous scans.

---

## Dashboard Output

For a scan (e.g. **Nike | Sneakers**), the dashboard shows:

- **AI Visibility Score™**
- Mention % · Avg Rank · Intent Coverage % · Share of Voice %
- **Top Cited Sources**
- Trend vs last scan · **Scan history**

---

## Tech Stack

- **Next.js 15** (App Router)
- **Supabase** (Auth + Postgres)
- **Perplexity API** (AI scanning; more engines later)
- **Tailwind CSS**
- **Stripe** (subscriptions)
- **Recharts** (analytics)

---

## Database (MVP)

**Table: `scans`**

| Column | Type |
|--------|------|
| id | UUID |
| user_id | UUID |
| brand | text |
| category | text |
| visibility_score | number |
| mention_rate | number |
| avg_rank | number |
| share_of_voice | number |
| intent_coverage | number |
| created_at | timestamp |

---

## Roadmap

| Phase | Scope |
|-------|--------|
| **1 – MVP** | Supabase auth, Perplexity scan engine, visibility scoring, dashboard, Stripe. |
| **2 – Intelligence** | Multi-engine (ChatGPT, Gemini), authority-weighted scoring, sentiment, competitor tracking. |
| **3 – Advanced** | Weekly reports, Slack alerts, CSV export, custom prompts, authority gap analysis. |

---

## Monetization

- **Starter** — Single AI engine, limited scans  
- **Pro** — Multi-engine, higher limits  
- **Enterprise** — Advanced analytics, exports, custom needs  

---

## Vision

BestSearch aims to become the **“Ahrefs for AI Search”**: the default analytics layer for measuring and optimizing brand visibility in AI answers.

---

## Environment Variables

```env
SUPABASE_URL=
SUPABASE_ANON_KEY=
PERPLEXITY_API_KEY=
STRIPE_SECRET_KEY=
NEXT_PUBLIC_APP_URL=
```

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Status

| Area | Status |
|------|--------|
| Auth | Planned |
| Scanner engine | In progress |
| Dashboard | In progress |
| Payments | Planned |

---

**BestSearch** — AI Influence Intelligence for modern marketers.
