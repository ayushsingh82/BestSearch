"use client";

import { useState } from "react";

type RedditThread = {
  id: string;
  title: string;
  subreddit: string;
  permalink: string;
  author: string;
  score: number;
  num_comments: number;
  created_utc: number;
  excerpt: string;
};

type SubredditFit = {
  subreddit: string;
  mention_count: number;
  avg_score: number;
  avg_comments: number;
  fit_score: number;
};

type Tab = "threads" | "fit";

function timeAgo(unixSeconds: number) {
  const diffMs = Date.now() - unixSeconds * 1000;
  const days = Math.floor(diffMs / 86400000);
  if (days < 1) return "today";
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function ReplyDraft({ thread, targetBrand }: { thread: RedditThread; targetBrand: string }) {
  const [reply, setReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const generate = async () => {
    setOpen(true);
    if (reply || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/reddit/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: thread.title,
          excerpt: thread.excerpt,
          subreddit: thread.subreddit,
          target_brand: targetBrand,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to draft a reply");
        return;
      }
      setReply(data.reply);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to draft a reply");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={generate}
        className="font-ibm-mono text-[11px] tracking-[1px] px-3 py-1.5 border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)] transition-colors"
      >
        {open ? "Hide reply draft" : "Suggest a reply"}
      </button>
      {open && (
        <div className="mt-3 p-3 border border-[var(--border)] bg-[var(--secondary)]">
          {loading ? (
            <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)]">Drafting…</p>
          ) : error ? (
            <p className="font-ibm-mono text-[11px] text-red-400">{error}</p>
          ) : (
            <>
              <p className="font-ibm-mono text-[12px] text-[var(--foreground)] leading-relaxed whitespace-pre-wrap">
                {reply}
              </p>
              <p className="font-ibm-mono text-[10px] text-[var(--muted-foreground)] mt-2">
                Draft only — review and edit before posting. Never post unattributed self-promotion.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function RedditMarketingPage() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("threads");
  const [threads, setThreads] = useState<RedditThread[]>([]);
  const [fit, setFit] = useState<SubredditFit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const search = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const res = await fetch(`/api/reddit/search?q=${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Search failed");
        setThreads([]);
        setFit([]);
        return;
      }
      setThreads(data.threads ?? []);
      setFit(data.communityFit ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-60px)]">
      <div className="max-w-[900px] mx-auto px-6 py-12 md:px-[48px]">
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="font-grotesk text-[28px] md:text-[36px] font-bold text-[var(--foreground)] tracking-tight">
              Reddit Marketing
            </h1>
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1 max-w-[560px]">
              Find the Reddit conversations your buyers are already having. Read-only — BestSearch never posts on
              your behalf. Every reply is a draft for you to review and disclose your affiliation before posting.
            </p>
          </div>

          <div className="border border-[var(--border)] p-6 bg-[var(--card)]">
            <div className="flex flex-wrap gap-3 items-end">
              <div className="flex flex-col gap-1 flex-1 min-w-[220px]">
                <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px]">
                  BRAND OR KEYWORD
                </span>
                <input
                  type="text"
                  placeholder="e.g. your brand name, or 'best CRM for startups'"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && search()}
                  className="h-[44px] w-full px-4 bg-[var(--secondary)] border border-[var(--border)] font-ibm-mono text-[14px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <button
                type="button"
                onClick={search}
                disabled={loading}
                className="h-[44px] px-6 bg-[var(--accent)] font-grotesk text-[12px] font-bold text-[var(--accent-foreground)] tracking-[1.5px] disabled:opacity-60 hover:opacity-90"
              >
                {loading ? "Searching…" : "Search Reddit"}
              </button>
            </div>
            {error && <p className="mt-3 font-ibm-mono text-[12px] text-red-400">{error}</p>}
          </div>

          {searched && !loading && !error && (
            <>
              <div className="flex gap-1 border-b border-[var(--border)]">
                {(["threads", "fit"] as Tab[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`font-ibm-mono text-[12px] px-4 py-2 -mb-px border-b-2 transition-colors ${
                      tab === t
                        ? "border-[var(--accent)] text-[var(--foreground)]"
                        : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                    }`}
                  >
                    {t === "threads" ? "Threads & Mentions" : "Community Fit Score"}
                  </button>
                ))}
              </div>

              {tab === "threads" && (
                <div className="flex flex-col gap-3">
                  {threads.length === 0 ? (
                    <div className="border border-[var(--border)] bg-[var(--card)] p-8 text-center">
                      <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)]">
                        No threads found for &quot;{query}&quot; in the last month. Try a broader term.
                      </p>
                    </div>
                  ) : (
                    threads.map((t) => (
                      <div key={t.id} className="p-4 border border-[var(--border)] bg-[var(--card)]">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-ibm-mono text-[10px] tracking-[1px] px-2 py-[2px] border border-[var(--border)] text-[var(--accent)]">
                            r/{t.subreddit}
                          </span>
                          <span className="font-ibm-mono text-[10px] text-[var(--muted-foreground)]">
                            u/{t.author} · {timeAgo(t.created_utc)}
                          </span>
                        </div>
                        <a
                          href={t.permalink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-grotesk text-[14px] text-[var(--foreground)] hover:text-[var(--accent)] hover:underline"
                        >
                          {t.title}
                        </a>
                        {t.excerpt && (
                          <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1 line-clamp-2">
                            {t.excerpt}
                          </p>
                        )}
                        <div className="flex items-center gap-4 mt-2">
                          <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)]">
                            ▲ {t.score} · {t.num_comments} comments
                          </span>
                        </div>
                        <div className="mt-3">
                          <ReplyDraft thread={t} targetBrand={query.trim()} />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === "fit" && (
                <div className="border border-[var(--border)] overflow-hidden overflow-x-auto">
                  <table className="w-full border-collapse min-w-[520px]">
                    <thead>
                      <tr className="bg-[var(--secondary)] border-b border-[var(--border)]">
                        <th className="text-left font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">Subreddit</th>
                        <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">Mentions</th>
                        <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">Avg Upvotes</th>
                        <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">Avg Comments</th>
                        <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">Fit Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fit.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] px-4 py-6 text-center">
                            No subreddits found.
                          </td>
                        </tr>
                      ) : (
                        fit.map((f) => (
                          <tr key={f.subreddit} className="border-b border-[var(--border)] last:border-b-0">
                            <td className="font-grotesk text-[13px] text-[var(--foreground)] px-4 py-3">r/{f.subreddit}</td>
                            <td className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] px-4 py-3 text-right">{f.mention_count}</td>
                            <td className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] px-4 py-3 text-right">{f.avg_score}</td>
                            <td className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] px-4 py-3 text-right">{f.avg_comments}</td>
                            <td className="font-ibm-mono text-[12px] text-[var(--accent)] px-4 py-3 text-right font-bold">{f.fit_score}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
