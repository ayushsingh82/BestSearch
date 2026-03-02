**bestSearch MVP Build Plan**  
**GEO Platform: AI Visibility + Traffic Analytics**  
*8-Week Launch Timeline for €89/mo SaaS*

---

## 👥 Team Roles

- **Frontend**: Next.js/Tailwind dashboard  
- **Backend**: Python API wrappers + queue  
- **DevOps**: Supabase/Vercel/Stripe setup  
- **QA**: API rate limits + parsing accuracy  

---

## 📋 Phase 1: Foundation (Weeks 1-2)

**Goal**: Authenticated prompt tester live

| Task                             | Owner    | Tech                         | Deliverable            |
|----------------------------------|----------|------------------------------|------------------------|
| Next.js 15 + Tailwind setup      | Frontend | `npx create-next-app@latest` | Deployed landing page  |
| Supabase project (auth + DB)     | DevOps   | Dashboard → SQL editor       | User signup flow       |
| API keys: OpenAI + Perplexity    | Backend  | $50-100/mo budget            | `.env` secrets         |
| Basic prompt tester              | Backend  | `/api/test-prompt`           | Form → AI response → JSON |

**Week 2 Demo**: "Enter brand → See if it appears in Perplexity"

---

## 🏗️ Phase 2: Visibility Engine (Weeks 3-4)

**Goal**: AI Visibility Score™ calculation + dashboard

| Task                       | Owner    | Tech                 | Deliverable                  |
|----------------------------|----------|----------------------|------------------------------|
| 1K prompt library seeding  | Backend  | CSV → Supabase       | "best [product] 2026" queries|
| Response parser            | Backend  | regex + GPT-4o-mini  | Extract: mentions, rank, URLs|
| Score algorithm            | Backend  | `(mentions/total)`   | JSON score object            |
| Celery + Redis queue       | Backend  | 100 prompts/scan     | Batch processing             |
| Recharts dashboard         | Frontend | Score trends table   | Competitor comparison        |

**Week 4 Demo**: "Brand X: 23% visibility, rank 2.1 average"

---

## 📊 Phase 3: Analytics Layer (Weeks 5-6)

**Goal**: Traffic correlation + crawler insights

| Task                 | Owner   | Tech              | Deliverable                  |
|----------------------|---------|-------------------|------------------------------|
| GA4 server-side tracking | DevOps | gtag.js + webhook | AI referrer segments        |
| Crawler log parser   | Backend | User-agent regex  | GPTBot/ClaudeBot dashboard   |
| Time-series DB       | Backend | Supabase cron     | Citation frequency trends    |
| Correlation charts   | Frontend| Recharts scatter  | AI vis vs organic decline    |

**Week 6 Demo**: "Perplexity drove 127 visits last week"

---

## 🚀 Phase 4: Launch Ready (Weeks 7-8)

**Goal**: Production SaaS with billing

| Task                 | Owner   | Tech             | Deliverable          |
|----------------------|---------|------------------|----------------------|
| Multi-engine support | Backend | Gemini/Claude APIs | 4-engine coverage  |
| Stripe Checkout      | DevOps  | €89/mo + trial   | Subscription tiers   |
| Competitor tracking  | Frontend| User-input rivals| Battlemap table      |
| Onboarding wizard    | Frontend| 60-sec score calc| Viral signup flow    |
| Beta testing (10 users) | QA   | Feedback form    | Launch approval      |

---

## 🏛️ System Architecture

```text
Landing Page → User Dashboard
       │              │
       ▼              ▼
      Next.js API Routes (auth → queue → results)
               │
        Supabase Postgres  ← real-time
               │
          Celery Workers
               │
          Redis Cache → AI APIs (OpenAI + others)
```

---

## 💰 Tech Stack & Costs

| Component | Tool                    | Monthly Cost      |
|----------|-------------------------|-------------------|
| Frontend | Next.js 15 + Tailwind   | Free (Vercel $20) |
| Database | Supabase Pro            | $25               |
| Queue    | Redis (Upstash)         | $10               |
| AI APIs  | OpenAI + Perplexity     | $100              |
| Billing  | Stripe                  | 2.9% + €0.30      |
| **Total**|                         | **$155/mo**       |

---

## ⏱️ Critical Path Timeline

```text
Week 1: [x] Next.js + Supabase live
Week 2: [x] Perplexity API wrapper
Week 3: [ ] Visibility Score™ algo
Week 4: [ ] Batch queue + dashboard  
Week 5: [ ] GA4 integration
Week 6: [ ] Multi-engine + Stripe
Week 8: [ ] Beta launch → 10 paying users
```

---

## 🚨 Risk Mitigation

1. **API Rate Limits**: Start 10 scans/user/day, queue everything  
2. **ToS Compliance**: No content generation, read-only queries  
3. **Parser Accuracy**: GPT-4o-mini fallback (97% citation extraction)  
4. **Churn Protection**: Weekly score emails + Slack alerts  

---

## 🎯 Success Metrics (Week 8)

- 10 paying customers @ €89/mo = €890 MRR  
- 80% trial → paid conversion  
- 73% dashboard retention D7  
- <5min time-to-first-score  

