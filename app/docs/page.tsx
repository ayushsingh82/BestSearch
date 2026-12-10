import type { Metadata } from "next";
import TocSidebar from "./TocSidebar";

export const metadata: Metadata = {
  title: "Docs — BestSearch",
  description: "What BestSearch is, how each AI engine works, and how the GEO scoring pipeline works.",
};

const TOC = [
  { href: "#what-is-bestsearch", label: "What is BestSearch" },
  { href: "#how-a-scan-works", label: "How a scan works" },
  { href: "#scoring", label: "Scoring methodology" },
  { href: "#engines", label: "How each AI engine works" },
  { href: "#bots", label: "AI bot traffic" },
  { href: "#reddit-marketing", label: "Reddit Marketing" },
  { href: "#dashboard", label: "Dashboard sections" },
  { href: "#changelog", label: "Changelog" },
];

const ENGINES = [
  {
    name: "Perplexity",
    id: "perplexity",
    how: "Perplexity runs a live web search for each query, reads the top results, and summarises them. If you're not in the pages it retrieves, you don't exist to it.",
    signal: "Get listed on the domains Perplexity cites — Sources tracks exactly which ones, per query.",
  },
  {
    name: "GPT-4o mini (OpenAI)",
    id: "openai",
    how: "GPT answers from memory baked in during training — it has no internet access in this mode. Brands appear because they were mentioned repeatedly in Wikipedia, news archives, and high-authority content before the training cutoff.",
    signal: "Long-term authority content (Wikipedia, press, comparison articles) moves this engine, not this week's blog post.",
  },
  {
    name: "ChatGPT (search)",
    id: "chatgpt_search",
    how: "Same GPT-4o mini model, but with OpenAI's Responses API web-search tool enabled — effectively ChatGPT's browse mode. It searches live and returns real citation URLs, like Perplexity.",
    signal: "Behaves like a search engine crawl target, not a training-data target — recent, indexable pages matter here.",
  },
  {
    name: "Gemini",
    id: "gemini",
    how: "Gemini grounds its answers in Google's knowledge graph and, for some queries, real-time Search. Brands show up because they have a verified Google Business Profile, a Wikidata entity, and structured markup on their site.",
    signal: "Structured data (schema.org, Business Profile, Wikidata) is the highest-leverage fix for this engine.",
  },
  {
    name: "Claude",
    id: "claude",
    how: "Claude answers from parametric memory built during training. It favours authoritative, factual web content — Wikipedia, comparison articles, and curated long-form pieces on high-authority sites. No live web access in standard mode.",
    signal: "Same lever as OpenAI's base model: durable, citation-worthy content on sites Claude's training data trusts.",
  },
];

const DASHBOARD_SECTIONS = [
  { name: "Home", desc: "Quick stats — visibility score, scan count, pending actions, plan." },
  { name: "Overview", desc: "Run a scan, see global/per-engine/consensus leaderboards, keyword intelligence, and citation gaps." },
  { name: "Actions", desc: "Every GEO recommendation you've tracked across all scans — mark done, filter by brand." },
  { name: "Sources", desc: "Domains AI models cite in your category, aggregated across your scan history." },
  { name: "Web Analytics", desc: "Privacy-first human visitor analytics for a site you embed the tracking snippet on." },
  { name: "LLM Analytics", desc: "Which AI bots (training / search indexing / user action) are crawling your site." },
  { name: "Reddit Marketing", desc: "Search Reddit for threads relevant to your brand, see which subreddits are worth engaging with, and draft (never auto-post) suggested replies." },
];

const CHANGELOG = [
  {
    date: "2026-07-29",
    items: [
      "Rebuilt the dashboard around a persistent sidebar: Home, Overview, Actions, Sources, Web Analytics, LLM Analytics, Reddit Marketing.",
      "Actions and Sources are now backed by real scan history, not just the last scan in memory — citations are persisted per scan result.",
      "Added Web Analytics and LLM Analytics: a public tracking snippet (`/track.js`), an ingestion endpoint, and bot classification (training / search indexing / user action) for OpenAI, Anthropic, Perplexity, Google, and Bing crawlers.",
      "Shipped Reddit Marketing v1 — read-only Reddit search, a community fit score heuristic, and AI-drafted reply suggestions with built-in disclosure guidance. See `md/reddit-marketing/engine.md` for the full spec.",
      "Navbar simplified to a single \"Get Started\" button; dashboard no longer requires login.",
      "Landing page: replaced screenshot placeholders in \"GEO in the Wild\" with in-house data visuals, rebuilt the hero mock as HTML/flexbox instead of hand-placed SVG coordinates.",
      "This page.",
    ],
  },
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-[80px] pt-10 first:pt-0">
      <h2 className="font-grotesk text-[20px] font-bold text-[var(--foreground)] tracking-[0.5px] mb-4">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background pt-[76px]">
      <div className="max-w-[1100px] mx-auto px-6 py-12 md:px-[48px] flex gap-12">
        {/* TOC */}
        <TocSidebar toc={TOC} />

        {/* Content */}
        <div className="flex-1 min-w-0 max-w-[720px]">
          <h1 className="font-grotesk text-[32px] md:text-[40px] font-bold text-[var(--foreground)] tracking-tight">
            Docs
          </h1>
          <p className="font-ibm-mono text-[13px] text-[var(--muted-foreground)] mt-2">
            What we&apos;re building, how it works, and how each AI engine actually decides who it recommends. We
            keep adding to this as we ship.
          </p>

          <div className="divide-y divide-[var(--border)]">
            <Section id="what-is-bestsearch" title="What is BestSearch">
              <p className="font-ibm-mono text-[13px] text-[var(--muted-foreground)] leading-relaxed">
                BestSearch is an AI visibility intelligence platform. As people research using Perplexity, ChatGPT,
                and Gemini instead of Google, brands need a layer beyond traditional SEO to know:
              </p>
              <ul className="mt-3 space-y-1.5">
                {[
                  "Are we appearing in AI answers?",
                  "How often are we recommended, and where do we rank vs competitors?",
                  "Which sources do AI models cite in our category?",
                  "Is our AI visibility improving over time?",
                ].map((q) => (
                  <li key={q} className="font-ibm-mono text-[13px] text-[var(--foreground)] flex gap-2">
                    <span className="text-[var(--accent)]">·</span>
                    {q}
                  </li>
                ))}
              </ul>
            </Section>

            <Section id="how-a-scan-works" title="How a scan works">
              <div className="border border-[var(--border)] divide-y divide-[var(--border)]">
                {[
                  ["1. Input", "You enter a query — e.g. \"best veg restaurant in Punjabi Bagh Delhi\"."],
                  ["2. Expand", "We generate up to 15 intent-based query variations: commercial, comparison, local, review, list."],
                  ["3. Scan", "Each variation runs across your selected engines (Perplexity, GPT-4o mini, ChatGPT search, Gemini, Claude)."],
                  ["4. Extract", "Entities are parsed from each response — JSON-first, falling back to numbered/bullet lists."],
                  ["5. Score", "We compute per-engine leaderboards plus a Global score and a Consensus score, then store and display them."],
                ].map(([step, desc]) => (
                  <div key={step} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 p-3">
                    <span className="font-grotesk text-[12px] font-bold text-[var(--accent)] w-[70px] shrink-0">
                      {step}
                    </span>
                    <span className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] leading-relaxed">
                      {desc}
                    </span>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="scoring" title="Scoring methodology">
              <div className="space-y-3">
                {[
                  ["Rank weight", "Each entity gets a weight by rank: rank 1 = 10 pts, rank 10 = 1 pt."],
                  ["Global score", "Σ rank_weight + per-engine bonus (Perplexity +2, OpenAI/Gemini +1)."],
                  ["Consensus score", "mentions × engines_count × avg(rank_weight) — rewards entities every engine agrees on."],
                  ["Volatility", "Top-3 rank variance across the last 5 scans of the same query → Stable / Moderate / High volatility."],
                ].map(([term, def]) => (
                  <div key={term} className="p-3 border border-[var(--border)] bg-[var(--card)]">
                    <span className="font-grotesk text-[13px] font-bold text-[var(--foreground)]">{term}</span>
                    <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1 leading-relaxed">{def}</p>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="engines" title="How each AI engine works">
              <div className="space-y-3">
                {ENGINES.map((e) => (
                  <div key={e.id} className="p-4 border border-[var(--border)] bg-[var(--card)]">
                    <span className="font-grotesk text-[14px] font-bold text-[var(--foreground)]">{e.name}</span>
                    <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-2 leading-relaxed">
                      {e.how}
                    </p>
                    <p className="font-ibm-mono text-[11px] text-[var(--accent)] mt-2 leading-relaxed">
                      → {e.signal}
                    </p>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="bots" title="AI bot traffic">
              <p className="font-ibm-mono text-[13px] text-[var(--muted-foreground)] leading-relaxed">
                AI vendors send crawlers to your site for different reasons. LLM Analytics classifies every hit into
                one of three categories:
              </p>
              <div className="mt-3 grid sm:grid-cols-3 gap-3">
                {[
                  ["Training bots", "Crawl content for potential use in training AI models (e.g. GPTBot, ClaudeBot)."],
                  ["Search indexing bots", "Index your site so an AI can cite it in a live search answer (e.g. OAI-SearchBot, PerplexityBot)."],
                  ["User action bots", "Visit a specific page only because a real user's prompt required it — a live citation signal (e.g. ChatGPT-User, Perplexity-User)."],
                ].map(([title, desc]) => (
                  <div key={title} className="p-3 border border-[var(--border)] bg-[var(--card)]">
                    <span className="font-grotesk text-[12px] font-bold text-[var(--foreground)]">{title}</span>
                    <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mt-1 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
              <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mt-3">
                Full reference table with every known bot is in{" "}
                <a href="/dashboard/llm-analytics" className="text-[var(--accent)] hover:underline">
                  LLM Analytics
                </a>
                .
              </p>
            </Section>

            <Section id="reddit-marketing" title="Reddit Marketing">
              <p className="font-ibm-mono text-[13px] text-[var(--muted-foreground)] leading-relaxed">
                Your buyers are already discussing your category on Reddit. Reddit Marketing surfaces those threads,
                scores which subreddits are worth your time, and drafts a reply for you to review — it never posts
                anything on its own.
              </p>

              <div className="mt-4 border border-[var(--border)] divide-y divide-[var(--border)]">
                {[
                  ["1. Search", "Enter a brand or keyword. We search Reddit for matching threads from the last month — title, subreddit, upvotes, comment count, and an excerpt."],
                  ["2. Community Fit Score", "Threads are grouped by subreddit and scored on engagement (upvotes + comments, weighted toward real discussion) and how often your terms come up there."],
                  ["3. Reply draft (on demand)", "Click \"Suggest a reply\" on any thread to get an AI-drafted comment. The prompt requires the model to sound like a real Redditor and disclose brand affiliation in-line if it mentions you — never pose as an unaffiliated stranger."],
                ].map(([step, desc]) => (
                  <div key={step} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 p-3">
                    <span className="font-grotesk text-[12px] font-bold text-[var(--accent)] w-[190px] shrink-0">
                      {step}
                    </span>
                    <span className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] leading-relaxed">
                      {desc}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 p-3 border border-[var(--border)] bg-[var(--card)]">
                <span className="font-grotesk text-[12px] font-bold text-[var(--foreground)]">Why read-only, by design</span>
                <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mt-1 leading-relaxed">
                  There is no submit/comment/vote scope anywhere in this feature — <code>lib/reddit/client.ts</code>{" "}
                  only ever calls Reddit&apos;s <code>GET</code> endpoints. Reply drafts are exactly that: drafts.
                  Undisclosed self-promotion is against Reddit&apos;s rules and is how &quot;marketing tools&quot;
                  turn into astroturfing bots — the prompt is written to avoid that by default.
                </p>
              </div>

              <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mt-3">
                Building this in the open — full architecture, the fit-score heuristic, environment variables, and
                known limitations are tracked in{" "}
                <code>md/reddit-marketing/engine.md</code>, updated as it grows. Try it at{" "}
                <a href="/dashboard/reddit-marketing" className="text-[var(--accent)] hover:underline">
                  Reddit Marketing
                </a>
                .
              </p>
            </Section>

            <Section id="dashboard" title="Dashboard sections">
              <div className="border border-[var(--border)] divide-y divide-[var(--border)]">
                {DASHBOARD_SECTIONS.map((s) => (
                  <div key={s.name} className="flex items-start gap-3 p-3">
                    <span className="font-grotesk text-[13px] font-bold text-[var(--foreground)] w-[140px] shrink-0">
                      {s.name}
                    </span>
                    <span className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] leading-relaxed">
                      {s.desc}
                    </span>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="changelog" title="Changelog">
              <div className="space-y-6">
                {CHANGELOG.map((entry) => (
                  <div key={entry.date}>
                    <span className="font-ibm-mono text-[11px] text-[var(--accent)] tracking-[1px]">
                      {entry.date}
                    </span>
                    <ul className="mt-2 space-y-1.5">
                      {entry.items.map((item) => (
                        <li key={item} className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] flex gap-2 leading-relaxed">
                          <span className="text-[var(--foreground)]">·</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mt-6">
                This log grows as we ship — check back for what&apos;s new.
              </p>
            </Section>
          </div>
        </div>
      </div>
    </div>
  );
}
