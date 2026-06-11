"use client";

import { useState } from "react";
import type { AeoScanResponse } from "@/app/api/aeo/scan/route";

const SURFACES = [
  { id: "perplexity", label: "Perplexity" },
  { id: "chatgpt", label: "ChatGPT" },
  { id: "gemini", label: "Gemini" },
  { id: "claude", label: "Claude" },
];

const FUNNEL_COLORS: Record<string, string> = {
  awareness: "var(--accent)",
  comparison: "#60a5fa",
  decision: "#34d399",
};

function ScoreRing({ score }: { score: number }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = score >= 60 ? "#34d399" : score >= 35 ? "var(--accent)" : "#f87171";

  return (
    <svg width="140" height="140" viewBox="0 0 140 140">
      <circle cx="70" cy="70" r={r} fill="none" stroke="var(--border)" strokeWidth="10" />
      <circle
        cx="70"
        cy="70"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 70 70)"
      />
      <text x="70" y="66" textAnchor="middle" fill="var(--foreground)" fontSize="28" fontWeight="bold" fontFamily="monospace">
        {score}
      </text>
      <text x="70" y="86" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11" fontFamily="monospace">
        AEO SCORE
      </text>
    </svg>
  );
}

export default function AeoPage() {
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [selectedSurfaces, setSelectedSurfaces] = useState<string[]>(["perplexity"]);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AeoScanResponse | null>(null);
  const [error, setError] = useState("");

  // Content scorer state
  const [scoreUrl, setScoreUrl] = useState("");
  const [scoring, setScoring] = useState(false);
  const [pageScore, setPageScore] = useState<{
    overall_score: number;
    has_direct_answer_lede: boolean;
    entity_density: number;
    has_faq_schema: boolean;
    has_article_schema: boolean;
    has_original_data: boolean;
    last_updated_days_ago: number | null;
    issues: string[];
  } | null>(null);

  function toggleSurface(id: string) {
    setSelectedSurfaces((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  async function runScan() {
    if (!brand.trim() || !category.trim()) {
      setError("Enter both brand and category.");
      return;
    }
    if (selectedSurfaces.length === 0) {
      setError("Select at least one AI engine.");
      return;
    }
    setError("");
    setLoading(true);
    setData(null);
    try {
      const res = await fetch("/api/aeo/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand, category, surfaces: selectedSurfaces }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Scan failed");
      setData(json);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  }

  async function runPageScore() {
    if (!scoreUrl.trim()) return;
    setScoring(true);
    setPageScore(null);
    try {
      const res = await fetch("/api/aeo/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: scoreUrl }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Score failed");
      setPageScore(json);
    } catch {
      // silently fail in UI
    } finally {
      setScoring(false);
    }
  }

  return (
    <main className="min-h-screen bg-[var(--background)] px-6 md:px-[120px] py-16">
      {/* Header */}
      <div className="flex flex-col gap-2 mb-12">
        <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[3px]">
          [AEO] // ANSWER ENGINE OPTIMIZATION
        </span>
        <h1 className="font-grotesk text-[40px] md:text-[56px] font-bold text-foreground tracking-[-1px] leading-[1.05]">
          AEO CITATION<br />TRACKER.
        </h1>
        <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] max-w-[560px] leading-[1.6] mt-1">
          MEASURE HOW OFTEN YOUR BRAND IS CITED ACROSS AWARENESS, COMPARISON, AND DECISION QUERIES. GET ENGINE-SPECIFIC PLAYBOOKS TO CLOSE THE GAP.
        </p>
      </div>

      {/* Scan Form */}
      <div className="flex flex-col gap-6 p-8 bg-[var(--card)] border border-[var(--border)] mb-10 max-w-[720px]">
        <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[01] // RUN AEO SCAN</span>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex flex-col gap-2 flex-1">
            <label className="font-ibm-mono text-[10px] text-muted-foreground tracking-[2px]">BRAND</label>
            <input
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g. BestSearch"
              className="h-[44px] px-4 bg-[var(--secondary)] border border-[var(--border)] font-ibm-mono text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-2 flex-1">
            <label className="font-ibm-mono text-[10px] text-muted-foreground tracking-[2px]">CATEGORY</label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. AI visibility tools"
              className="h-[44px] px-4 bg-[var(--secondary)] border border-[var(--border)] font-ibm-mono text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-ibm-mono text-[10px] text-muted-foreground tracking-[2px]">AI ENGINES</label>
          <div className="flex flex-wrap gap-2">
            {SURFACES.map((s) => {
              const active = selectedSurfaces.includes(s.id);
              return (
                <button
                  key={s.id}
                  onClick={() => toggleSurface(s.id)}
                  className="h-[36px] px-4 font-ibm-mono text-[11px] font-bold tracking-[1px] border transition-colors"
                  style={{
                    backgroundColor: active ? "var(--accent)" : "var(--secondary)",
                    borderColor: active ? "var(--accent)" : "var(--border)",
                    color: active ? "var(--background)" : "var(--muted-foreground)",
                  }}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p className="font-ibm-mono text-[11px] text-red-400 tracking-[1px]">{error}</p>
        )}

        <button
          onClick={runScan}
          disabled={loading}
          className="h-[48px] bg-[var(--accent)] font-grotesk text-[13px] font-bold text-[var(--background)] tracking-[2px] hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? "SCANNING..." : "RUN AEO SCAN →"}
        </button>
      </div>

      {/* Results */}
      {data && (
        <div className="flex flex-col gap-8">
          {/* Score + cluster shares */}
          <div className="flex flex-col md:flex-row gap-6">
            {/* Score ring */}
            <div className="flex flex-col items-center justify-center p-8 bg-[var(--card)] border border-[var(--border)] gap-3 w-full md:w-[220px] shrink-0">
              <ScoreRing score={data.aeo_score} />
              <span className="font-ibm-mono text-[10px] text-muted-foreground tracking-[2px] text-center">
                {data.brand.toUpperCase()} · {data.category.toUpperCase()}
              </span>
            </div>

            {/* Cluster bars */}
            <div className="flex flex-col gap-4 flex-1 p-8 bg-[var(--card)] border border-[var(--border)]">
              <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">CITATION SHARE BY FUNNEL STAGE</span>
              {data.cluster_shares.map((c) => (
                <div key={c.cluster_id} className="flex flex-col gap-[6px]">
                  <div className="flex items-center justify-between">
                    <span className="font-ibm-mono text-[11px] text-foreground tracking-[1px] uppercase">
                      {c.funnel_stage} — {c.label}
                    </span>
                    <span
                      className="font-ibm-mono text-[12px] font-bold"
                      style={{ color: FUNNEL_COLORS[c.funnel_stage] ?? "var(--accent)" }}
                    >
                      {c.share}%
                    </span>
                  </div>
                  <div className="w-full h-[6px] bg-[var(--secondary)]">
                    <div
                      className="h-full transition-all duration-700"
                      style={{
                        width: `${c.share}%`,
                        backgroundColor: FUNNEL_COLORS[c.funnel_stage] ?? "var(--accent)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Per-surface breakdown */}
          <div className="flex flex-col gap-2">
            <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px] mb-2">[02] // PER-ENGINE BREAKDOWN</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[2px]">
              {data.results.reduce<string[]>((acc, r) => acc.includes(r.surface) ? acc : [...acc, r.surface], []).map((surface) => {
                const surfaceResults = data.results.filter((r) => r.surface === surface);
                const totalCited = surfaceResults.reduce((s, r) => s + r.prompts_cited.length, 0);
                const totalPrompts = surfaceResults.reduce((s, r) => s + r.prompts_cited.length + r.prompts_missing.length, 0);
                const share = totalPrompts > 0 ? Math.round((totalCited / totalPrompts) * 100) : 0;

                return (
                  <div key={surface} className="flex flex-col gap-4 p-6 bg-[var(--secondary)] border border-[var(--border)]">
                    <div className="flex items-center justify-between">
                      <span className="font-grotesk text-[14px] font-bold text-foreground tracking-[1px] uppercase">
                        {surface}
                      </span>
                      <span className="font-ibm-mono text-[20px] font-bold" style={{ color: share >= 60 ? "#34d399" : share >= 30 ? "var(--accent)" : "#f87171" }}>
                        {share}%
                      </span>
                    </div>
                    <div className="w-full h-[4px] bg-[var(--border)]">
                      <div
                        className="h-full"
                        style={{
                          width: `${share}%`,
                          backgroundColor: share >= 60 ? "#34d399" : share >= 30 ? "var(--accent)" : "#f87171",
                        }}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      {surfaceResults.map((r) => (
                        <div key={r.cluster_id} className="flex items-center justify-between">
                          <span className="font-ibm-mono text-[10px] text-muted-foreground tracking-[1px] capitalize">
                            {r.cluster_id}
                          </span>
                          <span className="font-ibm-mono text-[10px] text-foreground">
                            {r.prompts_cited.length}/{r.prompts_cited.length + r.prompts_missing.length}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recommendations */}
          <div className="flex flex-col gap-4">
            <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[03] // AEO PLAYBOOK</span>
            {data.recommendations.map((group) => (
              <div key={group.surface} className="flex flex-col gap-2">
                <div className="flex items-center gap-3 py-2 border-b border-[var(--border)]">
                  <span className="font-grotesk text-[12px] font-bold text-foreground tracking-[2px] uppercase">
                    {group.surface}
                  </span>
                  <span
                    className="font-ibm-mono text-[11px] font-bold"
                    style={{ color: group.share >= 60 ? "#34d399" : group.share >= 30 ? "var(--accent)" : "#f87171" }}
                  >
                    {group.share}% CITATION SHARE
                  </span>
                </div>
                {group.recommendations.map((rec, i) => (
                  <div key={i} className="flex flex-col gap-2 p-4 bg-[var(--card)] border border-[var(--border)]">
                    <div className="flex items-start justify-between gap-4">
                      <p className="font-grotesk text-[13px] font-bold text-foreground leading-[1.4]">{rec.action}</p>
                      <div className="flex gap-2 shrink-0">
                        <span
                          className="font-ibm-mono text-[9px] font-bold px-2 py-1"
                          style={{
                            backgroundColor: rec.impact === "high" ? "var(--accent)" : "var(--secondary)",
                            color: rec.impact === "high" ? "var(--background)" : "var(--foreground)",
                          }}
                        >
                          {rec.impact.toUpperCase()}
                        </span>
                        <span className="font-ibm-mono text-[9px] px-2 py-1 bg-[var(--secondary)] text-muted-foreground border border-[var(--border)]">
                          {rec.effort.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <p className="font-ibm-mono text-[11px] text-muted-foreground leading-[1.6] tracking-[0.5px]">{rec.why}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Page Content Scorer */}
      <div className="flex flex-col gap-6 p-8 bg-[var(--card)] border border-[var(--border)] mt-12 max-w-[720px]">
        <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[04] // PAGE AEO READINESS SCORER</span>
        <p className="font-ibm-mono text-[11px] text-muted-foreground tracking-[1px] leading-[1.6]">
          PASTE A URL AND GET AN AEO READINESS SCORE — DIRECT ANSWER LEDE, ENTITY DENSITY, FAQ SCHEMA, ORIGINAL DATA SIGNALS.
        </p>
        <div className="flex gap-3">
          <input
            value={scoreUrl}
            onChange={(e) => setScoreUrl(e.target.value)}
            placeholder="https://example.com/blog/best-crm-tools"
            className="flex-1 h-[44px] px-4 bg-[var(--secondary)] border border-[var(--border)] font-ibm-mono text-[12px] text-foreground placeholder:text-muted-foreground/50 focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            onClick={runPageScore}
            disabled={scoring}
            className="h-[44px] px-6 bg-[var(--accent)] font-grotesk text-[11px] font-bold text-[var(--background)] tracking-[2px] hover:opacity-90 disabled:opacity-50"
          >
            {scoring ? "..." : "SCORE"}
          </button>
        </div>

        {pageScore && (
          <div className="flex flex-col gap-4 pt-2">
            <div className="flex items-center gap-4">
              <span className="font-grotesk text-[48px] font-bold" style={{ color: pageScore.overall_score >= 60 ? "#34d399" : pageScore.overall_score >= 35 ? "var(--accent)" : "#f87171" }}>
                {pageScore.overall_score}
              </span>
              <span className="font-ibm-mono text-[11px] text-muted-foreground tracking-[1px]">/ 100 AEO READINESS</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "DIRECT ANSWER LEDE", pass: pageScore.has_direct_answer_lede },
                { label: "FAQ SCHEMA", pass: pageScore.has_faq_schema },
                { label: "ARTICLE SCHEMA", pass: pageScore.has_article_schema },
                { label: "ORIGINAL DATA", pass: pageScore.has_original_data },
              ].map((check) => (
                <div key={check.label} className="flex items-center gap-2 p-3 bg-[var(--secondary)] border border-[var(--border)]">
                  <span style={{ color: check.pass ? "#34d399" : "#f87171" }} className="text-[14px]">
                    {check.pass ? "✓" : "✗"}
                  </span>
                  <span className="font-ibm-mono text-[10px] text-foreground tracking-[1px]">{check.label}</span>
                </div>
              ))}
            </div>
            {pageScore.issues.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">ISSUES TO FIX</span>
                {pageScore.issues.map((issue, i) => (
                  <div key={i} className="flex gap-3 p-3 bg-[var(--secondary)] border-l-2 border-l-[var(--accent)]">
                    <p className="font-ibm-mono text-[11px] text-foreground leading-[1.5] tracking-[0.5px]">{issue}</p>
                  </div>
                ))}
              </div>
            )}
            {pageScore.last_updated_days_ago !== null && (
              <p className="font-ibm-mono text-[11px] text-muted-foreground tracking-[1px]">
                LAST UPDATED: {pageScore.last_updated_days_ago} DAYS AGO
                {pageScore.last_updated_days_ago > 180 ? " — STALE" : " — FRESH"}
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
