<div align="center">

<img src="public/logo.svg" alt="BestSearch logo" width="96" height="96" />

# BestSearch

**See where your brand stands in AI answers.**

Track how Perplexity, ChatGPT, Gemini and Claude rank you against competitors,
which sources they cite, and which AI crawlers visit your site.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3FCF8E?logo=supabase&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Billing-635BFF?logo=stripe&logoColor=white)

[Features](#features) · [How it works](#how-it-works) · [Getting started](#getting-started) · [API](#api) · [Security](#security)

</div>

---

## Why BestSearch

People increasingly ask an AI engine instead of scrolling search results. Traditional SEO tools do not show whether you are in the answer. BestSearch does:

- Are we mentioned at all?
- Where do we rank against competitors, per engine?
- Which domains do the engines cite in our category?
- Is our visibility improving or slipping?
- Which AI bots are crawling our site?

## Features

| Area | What you get |
|------|--------------|
| **Scanner** | One query, expanded into intent variations and run across the engines you select |
| **Leaderboards** | Per-engine, global and cross-engine consensus rankings, with volatility |
| **Citations** | The domains behind the answers, and the gaps where competitors are cited and you are not |
| **Actions** | Recommendations you can track and mark done |
| **AEO tools** | Brand share of voice and page readiness scoring |
| **Analytics** | Human visitors and AI crawler traffic from one script tag |
| **Reddit** | Find relevant threads and draft replies (never posts for you) |
| **Alerts** | Slack rank-change alerts, weekly email digest, CSV export |

## How it works

```mermaid
flowchart LR
  A[Your query] --> B[Query variations]
  B --> C[AI engines]
  C --> D[Brand and citation extraction]
  D --> E[Scoring]
  E --> F[(Supabase)]
  F --> G[Dashboard]
```

**Scoring**

- **Global:** rank weight summed across responses (rank 1 = 10 points, rank 10 = 1), plus a small per-engine bonus.
- **Consensus:** favours brands that several engines agree on.
- **Volatility:** how much the top three move between recent scans of the same query.

## Tech stack

| Layer | Choice |
|-------|--------|
| App | Next.js 16 (App Router), React 19, TypeScript |
| UI | Tailwind CSS 4, Framer Motion, Recharts |
| Data and auth | Supabase (Postgres, Auth, row-level security) |
| AI engines | Perplexity, OpenAI, ChatGPT search, Gemini, Claude |
| Billing and email | Stripe, Resend |

## Getting started

**You need:** Node.js 20.9 or newer, a Supabase project and at least one AI engine API key.

```bash
git clone https://github.com/ayushsingh82/BestSearch.git
cd BestSearch
npm install
cp .env.example .env.local
```

1. **Database:** in the Supabase SQL editor, run every file in [`supabase/migrations`](./supabase/migrations) in order, on a new project (`002` drops and recreates the scan tables).
2. **Environment:** fill in `.env.local`.
3. **Auth:** in Supabase, under Authentication → URL Configuration, add `http://localhost:3000/auth/callback`.
4. **Run:** `npm run dev`, then open [http://localhost:3000](http://localhost:3000) and sign up.

### Environment variables

| Variable | Needed for |
|----------|------------|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sign-in and data (required) |
| `SUPABASE_SERVICE_ROLE_KEY` | Billing webhook, analytics collection, digest, refunding failed scans |
| `PERPLEXITY_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY` | Scans (at least one) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_STARTER`, `STRIPE_PRICE_PRO` | Paid plans |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `CRON_SECRET` | Weekly digest |
| `NEXT_PUBLIC_APP_URL` | Redirects and email links |

Spending limits on your AI provider accounts are strongly recommended. For Stripe, point a webhook at `/api/stripe/webhook`.

## Tracking snippet

```html
<script async src="https://your-domain.com/track.js" data-website-id="YOUR_WEBSITE_ID"></script>
```

Your website ID is shown in the Web Analytics and LLM Analytics tabs. Known AI and search crawlers are counted separately from people.

> Crawlers that do not run JavaScript will not be recorded by a script tag.

## API

All routes require a signed-in session unless noted.

| Route | Purpose |
|-------|---------|
| `POST /api/scan` | Run a scan |
| `GET /api/scans`, `GET /api/scan/[id]` | Scan history and results |
| `GET /api/scan/[id]/recommendations` | Recommendations for a brand |
| `POST /api/aeo/scan`, `POST /api/aeo/score` | Share of voice and page scoring |
| `GET /api/sources` | Cited domains across your scans |
| `/api/actions`, `/api/settings`, `/api/sites` | Tracked actions, preferences, tracked site |
| `GET /api/analytics/web`, `GET /api/analytics/llm` | Traffic reports |
| `GET /api/reddit/search`, `POST /api/reddit/reply` | Reddit research and drafts |
| `POST /api/stripe/checkout` | Start a subscription |
| `POST /api/collect` | Tracking ingestion (public) |
| `POST /api/stripe/webhook` | Stripe events (signature verified) |
| `POST /api/digest` | Weekly email (`Authorization: Bearer $CRON_SECRET`) |

## Security

- Row-level security: users can only read and change their own data.
- Usage limits are enforced in the database. The free plan includes 3 scans a month.
- User-supplied URLs cannot reach internal network addresses.
- Secrets stay server-side. Never commit `.env.local`.

## Project structure

```
app/                 pages, dashboard and API routes
lib/                 engines, scoring, auth, usage limits
supabase/migrations/ database schema and policies
public/track.js      analytics snippet
mcp-server/          MCP client for AI agents
```

## Status

BestSearch is in active development and not yet launched. The [MCP server](./mcp-server/README.md) needs API-key authentication, which is not built yet, before it can call the app.
