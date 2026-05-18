"use client";

import { useState, useEffect, useMemo } from "react";
import type { ScanResponse } from "@/app/api/scan/route";
import type { GlobalLeaderboardEntry } from "@/lib/globalScoring";
import type { ConsensusLeaderboardEntry } from "@/lib/consensusEngine";
import {
  buildBusinessInsights,
  findBusinessByQuery,
  type BusinessInsight,
} from "@/lib/keywordInsights";
import {
  explainRanking,
  outrankingTips,
  engineLabel,
  type Recommendation,
} from "@/lib/geoRecommendations";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

const TARGET_BUSINESS_KEY = "bestsearch.targetBusiness";

const ENGINE_OPTIONS = [
  { value: "perplexity", label: "Perplexity" },
  { value: "openai", label: "GPT-4o mini" },
  { value: "gemini", label: "Gemini" },
] as const;

type TabId = string;

type ScanListItem = {
  id: string;
  query: string;
  created_at: string;
  volatility_index: number | null;
  stability_label: string | null;
  top_scores: Record<string, number>;
};

export default function DashboardPage() {
  const [query, setQuery] = useState("");
  const [selectedEngines, setSelectedEngines] = useState<string[]>(["perplexity"]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResponse | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("global");
  const [trendData, setTrendData] = useState<ScanListItem[]>([]);
  const [history, setHistory] = useState<ScanListItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [loadingScanId, setLoadingScanId] = useState<string | null>(null);
  const [quota, setQuota] = useState<{
    plan: string;
    active: boolean;
    used: number;
    limit: number | null;
    remaining: number | null;
  } | null>(null);
  const [targetBusiness, setTargetBusiness] = useState<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(TARGET_BUSINESS_KEY);
    if (saved) setTargetBusiness(saved);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (targetBusiness) {
      window.localStorage.setItem(TARGET_BUSINESS_KEY, targetBusiness);
    } else {
      window.localStorage.removeItem(TARGET_BUSINESS_KEY);
    }
  }, [targetBusiness]);

  const refreshQuota = () => {
    fetch("/api/subscription")
      .then((r) => r.json())
      .then((q) => setQuota(q))
      .catch(() => setQuota(null));
  };

  const refreshHistory = () => {
    setHistoryLoading(true);
    fetch(`/api/scans?limit=20`)
      .then((r) => r.json())
      .then((data: { scans: ScanListItem[] }) => setHistory(data.scans ?? []))
      .catch(() => setHistory([]))
      .finally(() => setHistoryLoading(false));
  };

  useEffect(() => {
    refreshHistory();
    refreshQuota();
  }, []);

  useEffect(() => {
    if (!result?.query) return;
    fetch(`/api/scans?query=${encodeURIComponent(result.query)}&limit=7`)
      .then((r) => r.json())
      .then((data: { scans: ScanListItem[] }) => setTrendData(data.scans ?? []))
      .catch(() => setTrendData([]));
  }, [result?.query]);

  const loadScan = async (id: string) => {
    setLoadingScanId(id);
    setError(null);
    try {
      const res = await fetch(`/api/scan/${id}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to load scan");
        return;
      }
      setResult(data as ScanResponse);
      setActiveTab("global");
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoadingScanId(null);
    }
  };

  const toggleEngine = (engine: string) => {
    setSelectedEngines((prev) =>
      prev.includes(engine)
        ? prev.filter((e) => e !== engine)
        : [...prev, engine]
    );
  };

  const handleScan = async () => {
    if (!query.trim()) {
      setError("Enter a search query.");
      return;
    }
    if (selectedEngines.length === 0) {
      setError("Select at least one engine.");
      return;
    }
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: query.trim(),
          engines: selectedEngines,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Scan failed");
        return;
      }
      setResult(data as ScanResponse);
      setActiveTab("global");
      refreshHistory();
      refreshQuota();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const tabs: { id: TabId; label: string }[] = result
    ? [
        { id: "global", label: "Global" },
        ...Object.keys(result.engines).map((id) => ({
          id,
          label: ENGINE_OPTIONS.find((o) => o.value === id)?.label ?? id,
        })),
        { id: "consensus", label: "Consensus" },
      ]
    : [];

  const trendChartData = trendData
    .slice()
    .reverse()
    .map((s) => {
      const scores = Object.values(s.top_scores).filter((n) => n != null);
      const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      return {
        date: new Date(s.created_at).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        }),
        top_score: Number(avg.toFixed(1)),
      };
    });

  const insights: BusinessInsight[] = useMemo(() => {
    if (!result) return [];
    return buildBusinessInsights({
      engines: result.engines,
      global_leaderboard: result.global_leaderboard ?? [],
      consensus_leaderboard: result.consensus_leaderboard ?? [],
    });
  }, [result]);

  const targetInsight: BusinessInsight | null = useMemo(() => {
    if (!result || !targetBusiness.trim()) return null;
    return findBusinessByQuery(insights, targetBusiness);
  }, [insights, targetBusiness, result]);

  const recommendations: Recommendation[] = useMemo(() => {
    if (!result) return [];
    const allEngines = Object.keys(result.engines);
    const leader = insights[0] ?? null;
    if (targetBusiness.trim() && !targetInsight) {
      return outrankingTips({ target: { name: targetBusiness } as BusinessInsight, leader, allEngines });
    }
    return outrankingTips({ target: targetInsight, leader, allEngines });
  }, [result, insights, targetInsight, targetBusiness]);

  const divergenceData = (() => {
    if (!result?.engines) return [];
    const names = new Set<string>();
    Object.values(result.engines).forEach((entries) =>
      entries.slice(0, 5).forEach((e) => names.add(e.name))
    );
    return Array.from(names).slice(0, 5).map((name) => {
      const point: Record<string, string | number> = { name: name.length > 12 ? name.slice(0, 12) + "…" : name };
      Object.entries(result.engines).forEach(([engine, entries]) => {
        const entry = entries.find((e) => e.name === name);
        point[ENGINE_OPTIONS.find((o) => o.value === engine)?.label ?? engine] = entry?.score ?? 0;
      });
      return point;
    });
  })();

  return (
    <div className="min-h-screen bg-background pt-[60px]">
      <div className="max-w-[900px] mx-auto px-6 py-12 md:px-[48px]">
        <div className="flex flex-col gap-8">
          <div>
            <h1 className="font-grotesk text-[28px] md:text-[36px] font-bold text-[var(--foreground)] tracking-tight">
              Dashboard
            </h1>
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1">
              Query → variations → engines → entities → global & consensus leaderboard
            </p>
          </div>

          <div className="border border-[var(--border)] p-8 bg-[#0D0D0D]">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="font-grotesk text-[18px] font-bold text-[var(--foreground)] tracking-[1px]">
                Run a scan
              </h2>
              {quota && (
                <span
                  className="font-ibm-mono text-[11px] tracking-[1px] px-2 py-1 border border-[var(--border)] text-[var(--muted-foreground)]"
                  title="Free plan: 3 scans / month. Upgrade for unlimited."
                >
                  {quota.remaining == null
                    ? `${quota.plan.toUpperCase()} · unlimited`
                    : `FREE · ${quota.remaining} / ${quota.limit} scans left`}
                </span>
              )}
            </div>
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-2 max-w-[560px]">
              Enter a search query. We expand into intent-based variations, run each across selected engines, extract entities, then aggregate into global and consensus leaderboards.
            </p>

            <div className="mt-6 flex flex-col gap-4">
              <div className="flex flex-wrap gap-4 items-end">
                <div className="flex flex-col gap-1 flex-1 min-w-[200px]">
                  <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px]">QUERY</span>
                  <input
                    type="text"
                    placeholder="e.g. best veg restaurant in Punjabi Bagh Delhi"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="h-[44px] w-full max-w-[400px] px-4 bg-[#111] border border-[var(--border)] font-ibm-mono text-[14px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-0 focus:border-[var(--border)]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleScan}
                  disabled={loading}
                  className="h-[44px] px-6 bg-[var(--accent)] font-grotesk text-[12px] font-bold text-[var(--background)] tracking-[1.5px] disabled:opacity-60 disabled:cursor-not-allowed hover:opacity-90"
                >
                  {loading ? "Scanning…" : "Scan"}
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px]">ENGINES</span>
                <div className="flex flex-wrap gap-3">
                  {ENGINE_OPTIONS.map(({ value, label }) => (
                    <label
                      key={value}
                      className="flex items-center gap-2 cursor-pointer font-ibm-mono text-[13px] text-[var(--foreground)]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedEngines.includes(value)}
                        onChange={() => toggleEngine(value)}
                        className="w-4 h-4 accent-[var(--accent)]"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px]">
                  YOUR BUSINESS (OPTIONAL)
                </span>
                <input
                  type="text"
                  placeholder="e.g. Punjabi by Nature"
                  value={targetBusiness}
                  onChange={(e) => setTargetBusiness(e.target.value)}
                  className="h-[44px] w-full max-w-[400px] px-4 bg-[#111] border border-[var(--border)] font-ibm-mono text-[14px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-0 focus:border-[var(--border)]"
                />
                <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mt-1">
                  Track your own brand to get tailored ranking recommendations.
                </span>
              </div>
            </div>

            {error && (
              <p className="mt-4 font-ibm-mono text-[12px] text-[var(--destructive)]">
                {error}
              </p>
            )}
          </div>

          {result && (
            <div className="border border-[var(--border)] p-6 bg-[#0D0D0D]">
              <div className="flex flex-wrap items-center gap-4 justify-between">
                <div>
                  <h2 className="font-grotesk text-[18px] font-bold text-[var(--foreground)] tracking-[1px]">
                    Analytics
                  </h2>
                  <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1">
                    {result.query}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)]">
                    Queries run: <strong className="text-[var(--foreground)]">{result.total_queries_run}</strong>
                  </span>
                  <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)]">
                    Responses: <strong className="text-[var(--foreground)]">{result.total_responses}</strong>
                  </span>
                  {result.volatility && (
                    <span
                      className="font-ibm-mono text-[11px] px-2 py-1 rounded border border-[var(--border)]"
                      title="Rank volatility across recent scans"
                    >
                      {result.volatility.stability_label} ({result.volatility.volatility_index})
                    </span>
                  )}
                </div>
              </div>

              {result.query_variations_used?.length > 0 && (
                <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mt-2">
                  Query variations used: {result.query_variations_used.join(" · ")}
                </p>
              )}

              {tabs.length > 0 && (
                <div className="flex gap-1 mt-6 border-b border-[var(--border)]">
                  {tabs.map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className={`font-ibm-mono text-[12px] px-4 py-2 -mb-px border-b-2 transition-colors ${
                        activeTab === id
                          ? "border-[var(--accent)] text-[var(--foreground)]"
                          : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-6">
                {activeTab === "global" && result.global_leaderboard && (
                  <GlobalLeaderboardTable entries={result.global_leaderboard} />
                )}
                {activeTab === "consensus" && result.consensus_leaderboard && (
                  <ConsensusTable entries={result.consensus_leaderboard} />
                )}
                {activeTab !== "global" && activeTab !== "consensus" && result.engines[activeTab] && (
                  <LeaderboardTable entries={result.engines[activeTab]} />
                )}
              </div>

              {trendChartData.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] tracking-[1px] uppercase mb-3">
                    Trend (top score · last 7 scans)
                  </h3>
                  <div className="h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="date" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                        <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                        <Tooltip
                          contentStyle={{ background: "#111", border: "1px solid var(--border)" }}
                          labelStyle={{ color: "var(--foreground)" }}
                        />
                        <Line type="monotone" dataKey="top_score" stroke="var(--accent)" strokeWidth={2} dot={{ fill: "var(--accent)" }} name="Avg top score" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {divergenceData.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] tracking-[1px] uppercase mb-3">
                    Engine comparison (top 5)
                  </h3>
                  <div className="h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={divergenceData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                        <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
                        <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                        <Tooltip
                          contentStyle={{ background: "#111", border: "1px solid var(--border)" }}
                        />
                        <Legend />
                        {Object.keys(result.engines).map((engine, i) => {
                          const label = ENGINE_OPTIONS.find((o) => o.value === engine)?.label ?? engine;
                          const colors = ["var(--accent)", "#60A5FA", "#4ADE80"];
                          return (
                            <Bar
                              key={engine}
                              dataKey={label}
                              fill={colors[i % colors.length]}
                              radius={[0, 2, 2, 0]}
                            />
                          );
                        })}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {insights.length > 0 && (
                <KeywordIntelligencePanel
                  insights={insights}
                  totalEngines={Object.keys(result.engines).length}
                  targetBusiness={targetBusiness}
                  targetInsight={targetInsight}
                  recommendations={recommendations}
                />
              )}

              {result.debug_responses && result.debug_responses.length > 0 && (
                <details className="mt-6">
                  <summary className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] cursor-pointer">
                    Debug: Query → Engine → Raw AI Response
                  </summary>
                  <div className="mt-2 space-y-4 max-h-[400px] overflow-y-auto">
                    {result.debug_responses.map((r, i) => (
                      <div
                        key={i}
                        className="p-3 bg-[#111] border border-[var(--border)] rounded font-ibm-mono text-[11px]"
                      >
                        <div className="text-[var(--accent)]">
                          {r.query} → {r.engine}
                        </div>
                        <pre className="mt-2 text-[var(--muted-foreground)] whitespace-pre-wrap break-words">
                          {r.ai_response || "(empty)"}
                        </pre>
                      </div>
                    ))}
                  </div>
                </details>
              )}

              <details className="mt-6">
                <summary className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] cursor-pointer">
                  Raw JSON
                </summary>
                <pre className="mt-2 p-4 bg-[#111] border border-[var(--border)] font-ibm-mono text-[11px] text-[var(--muted-foreground)] overflow-x-auto rounded max-h-[300px] overflow-y-auto">
                  {JSON.stringify(
                    {
                      ...result,
                      debug_responses: result.debug_responses?.length
                        ? `[${result.debug_responses.length} raw responses - see Debug panel above]`
                        : undefined,
                    },
                    null,
                    2
                  )}
                </pre>
              </details>
            </div>
          )}

          <div className="border border-[var(--border)] p-6 bg-[#0D0D0D]">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="font-grotesk text-[16px] font-bold text-[var(--foreground)] tracking-[1px]">
                Scan history
              </h2>
              <button
                type="button"
                onClick={refreshHistory}
                disabled={historyLoading}
                className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] hover:text-[var(--foreground)] disabled:opacity-50"
              >
                {historyLoading ? "Loading…" : "Refresh"}
              </button>
            </div>
            <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mt-1">
              {history.length === 0 && !historyLoading
                ? "No past scans yet. Run one above to start building a history."
                : "Click a row to reload its leaderboard."}
            </p>

            {history.length > 0 && (
              <div className="mt-4 border border-[var(--border)] overflow-hidden rounded">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-[#111] border-b border-[var(--border)]">
                      <th className="text-left font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
                        Date
                      </th>
                      <th className="text-left font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
                        Query
                      </th>
                      <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
                        Top score
                      </th>
                      <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
                        Volatility
                      </th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((s) => {
                      const scores = Object.values(s.top_scores ?? {}).filter((n) => n != null);
                      const top = scores.length ? Math.max(...scores) : null;
                      const isLoadingRow = loadingScanId === s.id;
                      return (
                        <tr
                          key={s.id}
                          onClick={() => !isLoadingRow && loadScan(s.id)}
                          className="border-b border-[var(--border)] last:border-b-0 cursor-pointer hover:bg-[#141414] transition-colors"
                        >
                          <td className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] px-4 py-3 whitespace-nowrap">
                            {new Date(s.created_at).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </td>
                          <td className="font-grotesk text-[13px] text-[var(--foreground)] px-4 py-3">
                            {s.query}
                          </td>
                          <td className="font-ibm-mono text-[12px] text-[var(--accent)] px-4 py-3 text-right">
                            {top != null ? top : "—"}
                          </td>
                          <td className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] px-4 py-3 text-right">
                            {s.stability_label ?? "—"}
                            {s.volatility_index != null && (
                              <span className="ml-1 opacity-70">({s.volatility_index})</span>
                            )}
                          </td>
                          <td className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] px-4 py-3 text-right">
                            {isLoadingRow ? "Loading…" : "View →"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function GlobalLeaderboardTable({ entries }: { entries: GlobalLeaderboardEntry[] }) {
  return (
    <div className="border border-[var(--border)] overflow-hidden rounded">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#111] border-b border-[var(--border)]">
            <th className="text-left font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
              Rank
            </th>
            <th className="text-left font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
              Business
            </th>
            <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
              Score
            </th>
            <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
              Mentions
            </th>
            <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
              Engines
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.length === 0 ? (
            <tr>
              <td colSpan={5} className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] px-4 py-6 text-center">
                No results
              </td>
            </tr>
          ) : (
            entries.map((entry, i) => (
              <tr
                key={`${entry.name}-${i}`}
                className="border-b border-[var(--border)] last:border-b-0"
              >
                <td className="font-ibm-mono text-[12px] text-[var(--foreground)] px-4 py-3">
                  {i + 1}
                </td>
                <td className="font-grotesk text-[14px] text-[var(--foreground)] px-4 py-3">
                  {entry.name}
                </td>
                <td className="font-ibm-mono text-[12px] text-[var(--accent)] px-4 py-3 text-right">
                  {entry.score}
                </td>
                <td className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] px-4 py-3 text-right">
                  {entry.mentions}
                </td>
                <td className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] px-4 py-3 text-right">
                  {entry.engines}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function LeaderboardTable({
  entries,
}: {
  entries: { name: string; score: number }[];
}) {
  return (
    <div className="border border-[var(--border)] overflow-hidden rounded">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#111] border-b border-[var(--border)]">
            <th className="text-left font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
              Rank
            </th>
            <th className="text-left font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
              Business
            </th>
            <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
              Score
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.length === 0 ? (
            <tr>
              <td colSpan={3} className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] px-4 py-6 text-center">
                No results
              </td>
            </tr>
          ) : (
            entries.map((entry, i) => (
              <tr
                key={`${entry.name}-${i}`}
                className="border-b border-[var(--border)] last:border-b-0"
              >
                <td className="font-ibm-mono text-[12px] text-[var(--foreground)] px-4 py-3">
                  {i + 1}
                </td>
                <td className="font-grotesk text-[14px] text-[var(--foreground)] px-4 py-3">
                  {entry.name}
                </td>
                <td className="font-ibm-mono text-[12px] text-[var(--accent)] px-4 py-3 text-right">
                  {entry.score}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function ConsensusTable({ entries }: { entries: ConsensusLeaderboardEntry[] }) {
  return (
    <div className="border border-[var(--border)] overflow-hidden rounded">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#111] border-b border-[var(--border)]">
            <th className="text-left font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
              Rank
            </th>
            <th className="text-left font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
              Business
            </th>
            <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
              Consensus
            </th>
            <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
              Engines
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.length === 0 ? (
            <tr>
              <td colSpan={4} className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] px-4 py-6 text-center">
                No results
              </td>
            </tr>
          ) : (
            entries.map((entry, i) => (
              <tr
                key={`${entry.name}-${i}`}
                className="border-b border-[var(--border)] last:border-b-0"
              >
                <td className="font-ibm-mono text-[12px] text-[var(--foreground)] px-4 py-3">
                  {i + 1}
                </td>
                <td className="font-grotesk text-[14px] text-[var(--foreground)] px-4 py-3">
                  {entry.name}
                </td>
                <td className="font-ibm-mono text-[12px] text-[var(--accent)] px-4 py-3 text-right">
                  {entry.consensus_score}
                </td>
                <td className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] px-4 py-3 text-right">
                  {entry.engines_count}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function KeywordIntelligencePanel({
  insights,
  totalEngines,
  targetBusiness,
  targetInsight,
  recommendations,
}: {
  insights: BusinessInsight[];
  totalEngines: number;
  targetBusiness: string;
  targetInsight: BusinessInsight | null;
  recommendations: Recommendation[];
}) {
  const topFive = insights.slice(0, 5);
  const targetTrim = targetBusiness.trim();
  const targetIsMissing = !!targetTrim && !targetInsight;

  return (
    <div className="mt-10 border-t border-[var(--border)] pt-8">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="font-grotesk text-[16px] font-bold text-[var(--foreground)] tracking-[1px]">
            Keyword Intelligence
          </h3>
          <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mt-1">
            Why these businesses rank — and what it takes to rank above them.
          </p>
        </div>
        {targetTrim && (
          <span className="font-ibm-mono text-[11px] tracking-[1px] px-2 py-1 border border-[var(--border)] text-[var(--muted-foreground)]">
            TARGET: {targetTrim}
          </span>
        )}
      </div>

      {targetTrim && (
        <div
          className={`mt-4 p-4 border ${
            targetIsMissing
              ? "border-red-500/40 bg-red-950/10"
              : "border-[var(--accent)]/40 bg-[var(--accent)]/5"
          }`}
        >
          {targetIsMissing ? (
            <>
              <div className="font-grotesk text-[13px] font-bold text-red-400 tracking-[1px]">
                Not appearing on any engine
              </div>
              <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1">
                &quot;{targetTrim}&quot; was not mentioned in any of the {totalEngines} engine
                {totalEngines === 1 ? "" : "s"} for this query. The recommendations below are the
                fastest path onto the leaderboard.
              </p>
            </>
          ) : targetInsight ? (
            <>
              <div className="font-grotesk text-[13px] font-bold text-[var(--foreground)] tracking-[1px]">
                {targetInsight.name} — your position
              </div>
              <ul className="mt-2 space-y-1">
                {explainRanking(targetInsight, totalEngines).map((r, i) => (
                  <li
                    key={i}
                    className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] leading-relaxed"
                  >
                    · {r}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      )}

      <div className="mt-6">
        <h4 className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] uppercase mb-3">
          Why the top {topFive.length} rank where they do
        </h4>
        <div className="space-y-3">
          {topFive.map((b, i) => (
            <div key={`${b.name}-${i}`} className="p-3 border border-[var(--border)] bg-[#111]">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-grotesk text-[13px] font-bold text-[var(--foreground)]">
                  #{i + 1} · {b.name}
                </span>
                <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)]">
                  {b.engines_present.length}/{totalEngines} engines · {b.total_mentions} mentions
                </span>
              </div>
              <ul className="mt-2 space-y-1">
                {explainRanking(b, totalEngines).map((r, j) => (
                  <li
                    key={j}
                    className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] leading-relaxed"
                  >
                    · {r}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {recommendations.length > 0 && (
        <div className="mt-8">
          <h4 className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] uppercase mb-3">
            {targetTrim ? "How to rank above" : "General GEO playbook for this query"}
          </h4>
          <div className="space-y-2">
            {recommendations.map((rec, i) => (
              <div
                key={i}
                className="p-3 border border-[var(--border)] bg-[#111] flex flex-col gap-1"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`font-ibm-mono text-[10px] tracking-[1px] px-2 py-[2px] border ${
                      rec.priority === "high"
                        ? "border-[var(--accent)]/60 text-[var(--accent)]"
                        : rec.priority === "medium"
                          ? "border-[var(--border)] text-[var(--foreground)]"
                          : "border-[var(--border)] text-[var(--muted-foreground)]"
                    }`}
                  >
                    {rec.priority.toUpperCase()}
                  </span>
                  <span className="font-ibm-mono text-[10px] tracking-[1px] px-2 py-[2px] border border-[var(--border)] text-[var(--muted-foreground)]">
                    {engineLabel(rec.engine).toUpperCase()}
                  </span>
                </div>
                <div className="font-grotesk text-[13px] text-[var(--foreground)] mt-1">
                  {rec.action}
                </div>
                <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] leading-relaxed">
                  {rec.why}
                </p>
              </div>
            ))}
          </div>
          <p className="font-ibm-mono text-[10px] text-[var(--muted-foreground)] mt-3">
            Full engine playbooks are in <code>md/engines.md</code>.
          </p>
        </div>
      )}
    </div>
  );
}
