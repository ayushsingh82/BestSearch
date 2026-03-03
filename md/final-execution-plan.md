# bestSearch — Final Execution Plan (Simplified)

**Core product**: User searches → system scans → returns **AI Visibility Score™ + analytics.**

No fluff. No overbuilding. Ship in 5–7 days.

---

## 🧠 Final Product Vision

**User flow:**

1. User logs in  
2. Enters: **Brand** (e.g. "Nike"), **Category** (e.g. "Sneakers")  
3. Clicks **Scan**  
4. System: generates prompts → queries Perplexity (later OpenAI/Gemini) → detects mentions → calculates score → extracts citations  
5. Dashboard shows: AI Visibility Score™, Share of Voice, Average Rank, Intent Coverage, Top Cited Sources, Trend vs Last Scan  

Everything else is optional later.

**Multi-engine scan (full build):** See [multi-engine-scan-build.md](./multi-engine-scan-build.md) for: engine selector (Perplexity, OpenAI, Gemini), real API calls, parallel prompt loop, scoring, and dashboard UI. Auth can be skipped for testing.

---

## 🚀 Build Order (No Distraction)

### DAY 1 — Supabase + Auth (Foundation)

**Scope:**

- Email/password login  
- Protect `/dashboard`  
- Save `user_id` with every scan  
- Logout in header  

**DB — one table to start:**

```text
scans:
  id
  user_id
  brand
  category
  visibility_score
  share_of_voice
  avg_rank
  created_at
```

Do not overcomplicate the schema yet.

**Cursor prompt:**

```text
Add Supabase auth with:
- Email/password login
- Protect /dashboard
- Save user_id with scans
- Logout button in header
```

**Day 1 setup (already done in this repo):**

1. Create a project at [supabase.com](https://supabase.com) and get **Project URL** and **anon public** key.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. In Supabase SQL Editor, run the migration: `supabase/migrations/001_scans_table.sql`.
4. In Supabase Auth → URL Configuration, set **Site URL** to `http://localhost:3000` (or your production URL) and add `http://localhost:3000/auth/callback` to **Redirect URLs**.
5. Run `npm run dev`, open `/login`, sign up, then open `/dashboard`.

---

### DAY 2 — Core Scanner Engine (Perplexity Only)

**Scope:**

- `POST /api/scan`  
- Input: `{ brand, category }`  
- Generate ~20 prompts → call Perplexity → detect mentions + rank + citations → compute score → save to Supabase → return JSON  

**Logic:**

1. **Generate 20 prompts** (examples):  
   - best {category}, top {category}  
   - {brand} vs competitors, alternatives to {brand}, {brand} review  

2. **Call Perplexity API** for each prompt  

3. **Detect:**  
   - brand mentioned (true/false)  
   - position (rank by first occurrence)  
   - extract citations (domains)  

4. **Calculate:**  
   - `mentionRate = mentions / totalPrompts`  
   - `avgRank`  
   - `score = mentionRate * (1 / avgRank) * 100`  

5. **Save scan** to Supabase  
6. **Return** JSON response  

Test with Postman or curl. Do not build the dashboard until this works.

**Cursor prompt:**

```text
Create POST /api/scan

Input: { brand, category }

Steps:
1. Generate 20 prompts: best {category}, top {category}, {brand} vs competitors, alternatives to {brand}, {brand} review
2. Call Perplexity API for each prompt
3. Detect: brand mentioned (true/false), position (rank by first occurrence), extract citations
4. Calculate: mentionRate = mentions/totalPrompts, avgRank, score = mentionRate * (1/avgRank) * 100
5. Save scan to Supabase
6. Return JSON response
```

---

### DAY 3 — Intelligence Metrics (Simple Version)

**1. Share of Voice**

- If user provides competitor list:  
  `share_of_voice = brand_mentions / total_mentions_across_brands`  
- If no competitors: skip for now  

**2. Intent Coverage**

- Cluster prompts: commercial, comparison, review  
- `coverage = % of clusters where brand appeared`  

**3. Top Cited Sources**

- Count citation domains (e.g. nike.com, wikipedia.org, reddit.com)  
- Return top 5  

---

### DAY 4 — Dashboard MVP

**Layout (Tailwind cards, clean):**

- **Top:** AI Visibility Score (big number), Avg Rank, Mention %, Last scan date  
- **Second:** Intent coverage (donut), Mentions by cluster (bar chart)  
- **Third:** Top cited sources list  
- **Fourth:** Scan history table  

**Cursor prompt:**

```text
Build dashboard page:

Top Section: AI Visibility Score (big number), Avg Rank, Mention %, Last scan date
Second Section: Intent coverage donut, Mentions by cluster (bar chart)
Third Section: Top cited sources list
Fourth Section: Scan history table

Keep UI clean. Tailwind cards. No overdesign.
```

---

### DAY 5 — Stripe (After Scanner + Dashboard Work)

Only after: scan works, score is sensible, dashboard renders.

- **Free tier:** 3 scans  
- **Paid:** unlimited scans  
- Stripe Checkout  

---

## 📈 Metrics Shown to User

Example for **Nike | Sneakers**:

| Metric | Example value |
|--------|----------------|
| AI Visibility Score™ | 43.5% |
| Mention Rate | 65% |
| Average Rank | 1.9 |
| Intent Coverage | 67% |
| Share of Voice | 72% |
| Top Sources | nike.com, wikipedia.org, sneakernews.com |
| Trend | +3.2% vs last scan |

That’s the product.

---

## ⚠️ What NOT to Add Yet

- Gemini  
- Claude  
- Redis  
- Heavy authority scoring  
- Sentiment  

Validate that users care first.

---

## 🎯 Where the Value Is

Not the API calls. The value is:

- **Scoring formula**  
- **Competitive comparison**  
- **Trend tracking**  
- **Clear visual dashboard**  

That’s what founders pay for.

---

## 🧠 Founder Test

Goal: *“Can I give a founder a number that makes them slightly uncomfortable?”*

If Nike sees **Visibility Score: 21%**, they’ll want to improve it. That creates demand.

---

## 🏁 Final Execution Order (Summary)

1. Supabase auth  
2. Perplexity scan API  
3. Score + simple metrics (SOV, intent coverage, top sources)  
4. Dashboard  
5. Stripe  
6. Add OpenAI later  

Ship in 5–7 days.

---

**Next options (from GPT):**

- Refine scoring formula to be more defensible  
- Design pricing positioning  
- Simulate what first 10 customers would ask  

Use this doc as the single execution checklist before adding more engines or complexity.
