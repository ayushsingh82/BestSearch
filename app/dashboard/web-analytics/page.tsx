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
                <div className="border border-[var(--border)] bg-[var(--card)] p-6">
                  <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)]">
                    Waiting for your first pageview — install the snippet above, then visit your site.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-[2px] bg-[var(--border)] border border-[var(--border)]">
                <StatCard label="Live Visitors" value={data.live_visitors} />
                <StatCard label="Visitors" value={data.visitors.toLocaleString()} />
                <StatCard label="Pageviews" value={data.pageviews.toLocaleString()} />
                <StatCard label="Bounce Rate" value={`${data.bounce_rate}%`} />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <BreakdownTable title="Pages" rows={data.pages} />
                <BreakdownTable title="Referrers" rows={data.referrers} />
                <BreakdownTable title="Countries" rows={data.countries} />
                <BreakdownTable title="Devices" rows={data.devices} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
