# Reddit Marketing Engine

> Living doc for the Reddit Marketing feature. Append new sections here as it
> grows — this folder is meant to hold the complete spec, not just an idea
> capture (see `md/pending.md` for still-unscoped ideas).

## What it does

Surfaces Reddit conversations relevant to a brand or keyword, scores which
subreddits are worth engaging with, and drafts (never posts) suggested
replies for a human to review.

Three pieces, one page: `/dashboard/reddit-marketing`.

1. **Threads & Mentions** — live Reddit search for the query.
2. **Community Fit Score** — per-subreddit engagement scoring across the
   search results.
3. **Reply drafting** — an AI-drafted comment per thread, generated on
   demand, never auto-posted.

## Why it's read-only by design

This is the load-bearing design decision, not an afterthought:

- **No submit/comment/vote scopes are requested or used.** `lib/reddit/client.ts`
  only ever calls `GET` endpoints.
- **Reply drafts are explicitly framed as drafts for a human**, both in the UI
  copy and in the LLM prompt itself (`lib/reddit/replySuggestion.ts`). The
  prompt instructs the model to disclose brand affiliation in-line rather than
  write as an unaffiliated stranger, because undisclosed self-promotion is
  against Reddit's rules and is how "marketing tools" turn into astroturfing
  bots.
- If this ever grows a "post for me" button, that's a deliberate, separate
  decision requiring real Reddit OAuth write scopes, rate-limit-aware queuing,
  and almost certainly a disclosure/compliance review — not something to add
  quietly.

## Architecture

```
lib/reddit/
  client.ts            — HTTP client. OAuth "app-only" (client_credentials)
                          if REDDIT_CLIENT_ID/SECRET are set, else falls back
                          to Reddit's public unauthenticated .json endpoints.
  search.ts             — searchReddit(query, opts) → RedditThread[]
  fitScore.ts            — computeCommunityFit(threads) → SubredditFit[]
                          (groups by subreddit, scores engagement + volume)
  replySuggestion.ts     — suggestReply(...) → drafts a reply via whichever
                          AI engine is configured (openai → claude → gemini
                          → perplexity fallback order), never posts.

app/api/reddit/
  search/route.ts        — GET /api/reddit/search?q=&sort=&timeframe=&limit=
  reply/route.ts          — POST /api/reddit/reply { title, excerpt, subreddit, target_brand }

app/dashboard/reddit-marketing/page.tsx  — the UI: search box, Threads &
  Mentions / Community Fit Score tabs, per-thread "Suggest a reply" button.
```

## Community Fit Score — the heuristic

`fitScore.ts` scores each subreddit a search turned up results in:

```
engagement   = avg_upvotes + avg_comments * 2   (comments weighted higher — real discussion, not just upvotes)
volumeFactor = min(mention_count / 5, 1)         (caps out once you've got 5+ mentions)
fit_score    = min(100, (engagement / 50) * 70 + volumeFactor * 30)
```

This is a directional signal, not a scientifically validated model — it's
meant to answer "which of these subreddits should I actually spend time in,"
not to be defensible in a data-science review.

## Environment variables

Optional. Without them, search falls back to Reddit's public `.json`
endpoints (works fine for light use, stricter rate limits, no SLA):

```env
REDDIT_CLIENT_ID=
REDDIT_CLIENT_SECRET=
```

Get these from a "script" or "web app" type app at
https://www.reddit.com/prefs/apps — no user login required, this is
Reddit's documented app-only read access flow.

## Known limitations / next steps

- Reply drafting has no persistence — regenerating a reply for the same
  thread produces a fresh draft rather than reusing a saved one.
- `searchReddit` only hits Reddit's `/search` endpoint (title/selftext
  match). It doesn't yet search comments within threads for brand mentions.
- No per-user rate limiting on `/api/reddit/search` — worth adding if this
  sees real traffic, both to be a good API citizen and to avoid one user
  exhausting a shared OAuth app's quota.
- Sidebar currently links straight to the page; no sub-navigation. If the
  three tabs (Threads / Fit Score / eventually a saved-drafts view) outgrow
  a single page, split into real routes under `/dashboard/reddit-marketing/*`.
