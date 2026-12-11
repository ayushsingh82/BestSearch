# BestSearch plan

Mark `[x]` when done. Last updated 11 Dec 2026.

## Done
- [x] Core scanner code: query variations, 5 engine connectors, scoring, leaderboards (not yet run with live keys)
- [x] Code for history, quota, Stripe, digest, AEO, Reddit and MCP (not yet connected or tested)
- [x] Landing page redesign: navbar, mockups, pricing, footer, light theme
- [x] Dashboard redesign: icon sidebar, light layout
- [x] Placeholder blog page, Docs links hidden
- [x] Competitor research (`md/research/`)
- [x] Production build passes
- [x] Pushed to GitHub (10 Dec)

## Where we are
Most backend code exists (scan, scoring, history, quota, Stripe, digest, analytics, AEO, Reddit, MCP).
It is not connected: of the keys in `.env.local`, only the Supabase URL, anon key, sender email and app URL are set.
The Supabase project hostname does not resolve (NXDOMAIN), so there is no database or login right now.

# Left to do

## Phase 0: accounts and keys (founder)
- [ ] New Supabase project: URL, anon key, service role key
- [ ] OpenAI and Perplexity keys first; Gemini and Anthropic next. Set a monthly spend limit on each
- [ ] Domain
- [ ] Vercel project
- [ ] Stripe (test mode): secret key, Starter $29 and Pro $49 price IDs, webhook secret
- [ ] Resend key and verified sending domain

## Phase 1: make it safe (code done 11 Dec, not yet committed)
- [x] Sign-in required for scans, AEO, Reddit and page scoring
- [x] Row-level security fixed (migration 008; tested on a local Postgres)
- [x] Usage limits stored in the database
- [x] Dashboard and /aeo behind login
- [x] Digest refuses without CRON_SECRET, uses the service role
- [x] Raw AI responses no longer sent to the browser
- [x] Page scorer blocks internal addresses; login redirect stays on site; Slack alerts only go to Slack
- [x] Stripe webhook reports failures so Stripe retries
- [ ] Test signed in, end to end (needs the new Supabase project)
- [ ] Limit /api/collect (public tracking endpoint)
- [ ] API keys for the MCP server (it cannot sign in, so it is blocked now)

## Phase 2: make it work end to end
- [ ] Run migrations 001 to 008, in order, on the new database
- [ ] Verify each engine's model name with a real call
- [ ] Run scans as background jobs (15 prompts x 5 engines is too slow for one request)
- [ ] Cache and store results in the database; include location and brand in the cache key
- [ ] Schedule the digest and re-scans (cron)
- [ ] Test sign up, scan, quota, upgrade, cancel

## Phase 3: ready for users
- [ ] Onboarding: brand, website, competitors, first scan
- [ ] Trend charts for visibility, rank and share of voice from real history
- [ ] Privacy policy, terms, working footer links
- [ ] Error tracking, product analytics, cost per scan
- [ ] Tests for scoring and quota; CI build
- [ ] Remove or build what pricing promises for Team (seats, integrations, SLA)

## Phase 4: get users
- [ ] Free public visibility report (no login, strictly limited) as the lead magnet
- [ ] 10 hand-picked pilot users before any ads
- [ ] Blog posts, directory launches, founder outreach
