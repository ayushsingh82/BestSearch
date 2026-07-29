"use client";

import { useEffect, useState } from "react";
import InstallSnippet from "../components/InstallSnippet";

type WebAnalytics = {
  site: { website_id: string; name: string; domain: string | null } | null;
  has_data: boolean;
  live_visitors: number;
  visitors: number;
  pageviews: number;
  bounce_rate: number;
  pages: { key: string; count: number }[];
  referrers: { key: string; count: number }[];
  countries: { key: string; count: number }[];
  devices: { key: string; count: number }[];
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

const DEMO: Omit<WebAnalytics, "site" | "has_data"> = {
  live_visitors: 3,
  visitors: 1240,
  pageviews: 3860,
  bounce_rate: 41.2,
  pages: [
    { key: "/", count: 980 },
    { key: "/pricing", count: 410 },
    { key: "/blog/ai-search-visibility", count: 260 },
    { key: "/docs", count: 140 },
  ],
  referrers: [
    { key: "Direct", count: 720 },
    { key: "google.com", count: 380 },
    { key: "chatgpt.com", count: 95 },
    { key: "perplexity.ai", count: 45 },
  ],
  countries: [
    { key: "US", count: 540 },
    { key: "IN", count: 310 },
    { key: "DE", count: 140 },
    { key: "GB", count: 90 },
  ],
  devices: [
    { key: "Desktop", count: 760 },
    { key: "Mobile", count: 410 },
    { key: "Tablet", count: 70 },
  ],
};

function BreakdownTable({ title, rows }: { title: string; rows: { key: string; count: number }[] }) {
  const max = rows[0]?.count ?? 1;
  return (
    <div className="border border-[var(--border)] bg-[var(--card)] p-5">
      <h3 className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] uppercase mb-3">
        {title}
      </h3>
      {rows.length === 0 ? (
        <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)]">No data yet</p>
      ) : (
        <div className="flex flex-col gap-2">
          {rows.map((r) => (
            <div key={r.key} className="relative">
              <div
                className="absolute inset-y-0 left-0 bg-[var(--accent)]/10"
                style={{ width: `${Math.max(4, (r.count / max) * 100)}%` }}
              />
              <div className="relative flex items-center justify-between px-2 py-1.5">
                <span className="font-ibm-mono text-[12px] text-[var(--foreground)] truncate">{r.key}</span>
                <span className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] shrink-0 ml-2">
                  {r.count.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function WebAnalyticsPage() {
  const [data, setData] = useState<WebAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics/web?days=30")
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-[calc(100vh-60px)]">
      <div className="max-w-[1000px] mx-auto px-6 py-12 md:px-[48px]">
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="font-grotesk text-[28px] md:text-[36px] font-bold text-[var(--foreground)] tracking-tight">
              Web Analytics
            </h1>
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1">
              Privacy-first analytics for your website. Last 30 days.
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
                <div className="flex items-center justify-between gap-3 border border-[var(--accent)]/40 bg-[var(--accent)]/5 p-4">
                  <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)]">
                    Waiting for your first pageview. Everything below is <strong className="text-[var(--foreground)]">example data</strong> so
                    you can see what this looks like — install the snippet above to replace it with your own.
                  </p>
                  <span className="font-ibm-mono text-[10px] tracking-[1px] px-2 py-1 border border-[var(--accent)] text-[var(--accent)] shrink-0">
                    EXAMPLE DATA
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-[2px] bg-[var(--border)] border border-[var(--border)]">
                <StatCard label="Live Visitors" value={data.has_data ? data.live_visitors : DEMO.live_visitors} />
                <StatCard label="Visitors" value={(data.has_data ? data.visitors : DEMO.visitors).toLocaleString()} />
                <StatCard label="Pageviews" value={(data.has_data ? data.pageviews : DEMO.pageviews).toLocaleString()} />
                <StatCard label="Bounce Rate" value={`${data.has_data ? data.bounce_rate : DEMO.bounce_rate}%`} />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <BreakdownTable title="Pages" rows={data.has_data ? data.pages : DEMO.pages} />
                <BreakdownTable title="Referrers" rows={data.has_data ? data.referrers : DEMO.referrers} />
                <BreakdownTable title="Countries" rows={data.has_data ? data.countries : DEMO.countries} />
                <BreakdownTable title="Devices" rows={data.has_data ? data.devices : DEMO.devices} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
