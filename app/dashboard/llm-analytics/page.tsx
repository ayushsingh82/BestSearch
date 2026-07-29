"use client";

import { useEffect, useState } from "react";
import InstallSnippet from "../components/InstallSnippet";
import { BOT_REFERENCE, categoryLabel } from "@/lib/botDetection";

type LlmAnalytics = {
  site: { website_id: string; name: string; domain: string | null } | null;
  has_data: boolean;
  live_bots: number;
  bot_pageviews: number;
  pages: { path: string; visitors: number; views: number }[];
  bots: { name: string; count: number }[];
};

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border border-[var(--border)] bg-[var(--card)] p-5 flex flex-col gap-1">
      <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] uppercase">
        {label}
      </span>
      <span className="font-grotesk text-[26px] font-bold text-[var(--foreground)]">{value}</span>
    </div>
  );
}

const CATEGORY_COLOR: Record<string, string> = {
  training: "text-orange-400",
  search_indexing: "text-blue-400",
  user_action: "text-green-400",
  crawler: "text-[var(--muted-foreground)]",
};

export default function LlmAnalyticsPage() {
  const [data, setData] = useState<LlmAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics/llm?days=30")
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const maxBot = data?.bots[0]?.count ?? 1;
  const maxPage = data?.pages[0]?.views ?? 1;

  return (
    <div className="min-h-[calc(100vh-60px)]">
      <div className="max-w-[1000px] mx-auto px-6 py-12 md:px-[48px]">
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="font-grotesk text-[28px] md:text-[36px] font-bold text-[var(--foreground)] tracking-tight">
              LLM Analytics
            </h1>
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1">
              AI and bot traffic to your site. Last 30 days.
            </p>
          </div>

          {loading ? (
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)]">Loading…</p>
          ) : !data?.site ? (
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)]">Couldn&apos;t load your site.</p>
          ) : (
            <>
              <InstallSnippet websiteId={data.site.website_id} />

              {!data.has_data && (
                <div className="border border-[var(--border)] bg-[var(--card)] p-6">
                  <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)]">
                    No bot visits recorded yet — install the snippet above. AI crawlers (GPTBot, ClaudeBot,
                    PerplexityBot, and friends) will start showing up here once they crawl your site.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-[2px] bg-[var(--border)] border border-[var(--border)]">
                <StatCard label="Live Bots" value={data.live_bots} />
                <StatCard label="Bot Pageviews" value={data.bot_pageviews.toLocaleString()} />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="border border-[var(--border)] bg-[var(--card)] p-5">
                  <h3 className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] uppercase mb-3">
                    Pages
                  </h3>
                  {data.pages.length === 0 ? (
                    <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)]">No data yet</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {data.pages.map((p) => (
                        <div key={p.path} className="relative">
                          <div
                            className="absolute inset-y-0 left-0 bg-[var(--accent)]/10"
                            style={{ width: `${Math.max(4, (p.views / maxPage) * 100)}%` }}
                          />
                          <div className="relative flex items-center justify-between px-2 py-1.5">
                            <span className="font-ibm-mono text-[12px] text-[var(--foreground)] truncate">{p.path}</span>
                            <span className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] shrink-0 ml-2">
                              {p.visitors} · {p.views}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border border-[var(--border)] bg-[var(--card)] p-5">
                  <h3 className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] uppercase mb-3">
                    AI / Bots
                  </h3>
                  {data.bots.length === 0 ? (
                    <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)]">No data yet</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {data.bots.map((b) => (
                        <div key={b.name} className="relative">
                          <div
                            className="absolute inset-y-0 left-0 bg-[var(--accent)]/10"
                            style={{ width: `${Math.max(4, (b.count / maxBot) * 100)}%` }}
                          />
                          <div className="relative flex items-center justify-between px-2 py-1.5">
                            <span className="font-ibm-mono text-[12px] text-[var(--foreground)] truncate">{b.name}</span>
                            <span className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] shrink-0 ml-2">
                              {b.count.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="border border-[var(--border)] bg-[var(--card)] p-5">
                <h3 className="font-grotesk text-[15px] font-bold text-[var(--foreground)] tracking-[0.5px] mb-1">
                  AI Bots Explained
                </h3>
                <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mb-4 leading-relaxed">
                  Training bots crawl content for future model training. Search indexing bots power AI search
                  answers (like Google indexing). User action bots visit a page only when a real user&apos;s prompt
                  requires it — that&apos;s a signal your content is being surfaced live in an AI answer.
                </p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {BOT_REFERENCE.map((b) => (
                    <div key={b.name} className="flex items-center justify-between px-3 py-2 border border-[var(--border)]">
                      <div className="flex flex-col">
                        <span className="font-grotesk text-[12px] text-[var(--foreground)]">{b.name}</span>
                        <span className="font-ibm-mono text-[10px] text-[var(--muted-foreground)]">{b.vendor}</span>
                      </div>
                      <span className={`font-ibm-mono text-[10px] tracking-[0.5px] ${CATEGORY_COLOR[b.category]}`}>
                        {categoryLabel(b.category)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
