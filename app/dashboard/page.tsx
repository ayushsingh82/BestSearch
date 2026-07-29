"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type ScanListItem = {
  id: string;
  query: string;
  created_at: string;
  top_scores: Record<string, number>;
};

type TrackedAction = {
  id: string;
  action_text: string;
  target_brand: string;
  engine: string;
  marked_done: boolean;
  created_at: string;
};

type Quota = {
  plan: string;
  active: boolean;
  used: number;
  limit: number | null;
  remaining: number | null;
};

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="border border-[var(--border)] bg-[var(--card)] p-5 flex flex-col gap-1">
      <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] uppercase">
        {label}
      </span>
      <span className="font-grotesk text-[28px] font-bold text-[var(--foreground)]">{value}</span>
      {sub && <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)]">{sub}</span>}
    </div>
  );
}

function ShortcutCard({ href, title, description }: { href: string; title: string; description: string }) {
  return (
    <Link
      href={href}
      className="border border-[var(--border)] bg-[var(--card)] p-5 flex flex-col gap-2 hover:border-[var(--accent)] transition-colors group"
    >
      <span className="font-grotesk text-[14px] font-bold text-[var(--foreground)] tracking-[0.5px]">
        {title}
      </span>
      <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] leading-relaxed">
        {description}
      </span>
      <span className="font-ibm-mono text-[11px] text-[var(--accent)] mt-1 group-hover:translate-x-1 transition-transform">
        Open →
      </span>
    </Link>
  );
}

export default function DashboardHomePage() {
  const [scans, setScans] = useState<ScanListItem[]>([]);
  const [actions, setActions] = useState<TrackedAction[]>([]);
  const [quota, setQuota] = useState<Quota | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/scans?limit=10").then((r) => r.json()).catch(() => ({ scans: [] })),
      fetch("/api/actions").then((r) => r.json()).catch(() => ({ actions: [] })),
      fetch("/api/subscription").then((r) => r.json()).catch(() => null),
    ]).then(([scansData, actionsData, quotaData]) => {
      setScans(scansData.scans ?? []);
      setActions(actionsData.actions ?? []);
      setQuota(quotaData);
      setLoading(false);
    });
  }, []);

  const latestScan = scans[0];
  const latestScores = latestScan ? Object.values(latestScan.top_scores ?? {}) : [];
  const visibilityScore = latestScores.length
    ? Math.round(latestScores.reduce((a, b) => a + b, 0) / latestScores.length)
    : null;

  const pendingActions = actions.filter((a) => !a.marked_done);

  return (
    <div className="min-h-[calc(100vh-60px)]">
      <div className="max-w-[1000px] mx-auto px-6 py-12 md:px-[48px]">
        <div className="flex flex-col gap-8">
          <div>
            <h1 className="font-grotesk text-[28px] md:text-[36px] font-bold text-[var(--foreground)] tracking-tight">
              Home
            </h1>
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1">
              Your AI-search visibility at a glance.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-[2px] bg-[var(--border)] border border-[var(--border)]">
            <StatCard
              label="Visibility Score"
              value={loading ? "—" : visibilityScore != null ? `${visibilityScore}` : "—"}
              sub={latestScan ? `Latest: "${latestScan.query}"` : "Run your first scan"}
            />
            <StatCard
              label="Scans"
              value={loading ? "—" : String(scans.length)}
              sub={quota?.remaining != null ? `${quota.remaining} left this month` : quota ? "Unlimited" : undefined}
            />
            <StatCard
              label="Pending Actions"
              value={loading ? "—" : String(pendingActions.length)}
              sub={actions.length ? `${actions.length} tracked total` : "No actions tracked yet"}
            />
            <StatCard
              label="Plan"
              value={loading ? "—" : quota ? quota.plan.toUpperCase() : "FREE"}
              sub={quota?.active ? "Active" : undefined}
            />
          </div>

          <div>
            <h2 className="font-grotesk text-[16px] font-bold text-[var(--foreground)] tracking-[1px] mb-4">
              Jump in
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-[2px] bg-[var(--border)] border border-[var(--border)]">
              <ShortcutCard
                href="/dashboard/overview"
                title="Run a scan →"
                description="Track a new prompt across ChatGPT, Perplexity, Gemini, and Claude."
              />
              <ShortcutCard
                href="/dashboard/actions"
                title="Review actions →"
                description="Work through your GEO recommendation playbook."
              />
              <ShortcutCard
                href="/dashboard/sources"
                title="Check sources →"
                description="See which domains AI models cite in your category."
              />
              <ShortcutCard
                href="/dashboard/web-analytics"
                title="Web analytics →"
                description="Human visitor traffic to your site, privacy-first."
              />
              <ShortcutCard
                href="/dashboard/llm-analytics"
                title="LLM analytics →"
                description="Which AI bots are crawling or citing your site."
              />
            </div>
          </div>

          {scans.length > 0 && (
            <div>
              <h2 className="font-grotesk text-[16px] font-bold text-[var(--foreground)] tracking-[1px] mb-4">
                Recent scans
              </h2>
              <div className="border border-[var(--border)] overflow-hidden">
                {scans.slice(0, 5).map((s) => {
                  const scores = Object.values(s.top_scores ?? {});
                  const top = scores.length ? Math.max(...scores) : null;
                  return (
                    <Link
                      key={s.id}
                      href="/dashboard/overview"
                      className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--secondary)] transition-colors"
                    >
                      <span className="font-grotesk text-[13px] text-[var(--foreground)]">{s.query}</span>
                      <span className="flex items-center gap-4">
                        <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)]">
                          {new Date(s.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                        </span>
                        <span className="font-ibm-mono text-[12px] text-[var(--accent)]">
                          {top != null ? top : "—"}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
