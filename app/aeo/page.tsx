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

function scoreColor(n: number) {
  return n >= 60 ? "#34d399" : n >= 35 ? "var(--accent)" : "#f87171";
}

function ScoreRing({ score, label }: { score: number; label: string }) {
  const r = 48;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  return (
    <svg width="120" height="120" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r={r} fill="none" stroke="var(--border)" strokeWidth="9" />
      <circle cx="60" cy="60" r={r} fill="none" stroke={scoreColor(score)} strokeWidth="9"
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" transform="rotate(-90 60 60)" />
      <text x="60" y="57" textAnchor="middle" fill="var(--foreground)" fontSize="22" fontWeight="bold" fontFamily="monospace">{score}</text>
      <text x="60" y="73" textAnchor="middle" fill="var(--muted-foreground)" fontSize="9" fontFamily="monospace">{label}</text>
    </svg>
  );
}

function Bar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="w-full h-[5px] bg-[var(--secondary)]">
      <div className="h-full transition-all duration-700" style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: color }} />
    </div>
  );
}

export default function AeoPage() {
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [selectedSurfaces, setSelectedSurfaces] = useState<string[]>(["perplexity"]);
  const [useIndustry, setUseIndustry] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AeoScanResponse | null>(null);
  const [error, setError] = useState("");

  // Content scorer
  const [scoreUrl, setScoreUrl] = useState("");
  const [scoring, setScoring] = useState(false);
  const [pageScore, setPageScore] = useState<{
    overall_score: number; has_direct_answer_lede: boolean; entity_density: number;
    has_faq_schema: boolean; has_article_schema: boolean; has_original_data: boolean;
    last_updated_days_ago: number | null; issues: string[];
  } | null>(null);

  function toggleSurface(id: string) {
    setSelectedSurfaces((p) => p.includes(id) ? p.filter((s) => s !== id) : [...p, id]);
  }

  async function runScan() {
    if (!brand.trim() || !category.trim()) { setError("Enter both brand and category."); return; }
    if (selectedSurfaces.length === 0) { setError("Select at least one AI engine."); return; }
    setError(""); setLoading(true); setData(null);
    try {
      const res = await fetch("/api/aeo/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand, category, surfaces: selectedSurfaces, use_industry_prompts: useIndustry }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Scan failed");
      setData(json);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally { setLoading(false); }
  }

  async function runPageScore() {
    if (!scoreUrl.trim()) return;
    setScoring(true); setPageScore(null);
    try {
      const res = await fetch("/api/aeo/score", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: scoreUrl }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setPageScore(json);
    } catch { /* silent */ } finally { setScoring(false); }
  }

  return (
    <main className="min-h-screen bg-[var(--background)] pt-[76px]">
      <div className="max-w-[900px] mx-auto px-6 py-12 md:px-[48px]">

      {/* Header */}
      <div className="flex flex-col gap-2 mb-12">
        <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[3px]">
          [AEO] // ANSWER ENGINE OPTIMIZATION
        </span>
        <h1 className="font-grotesk text-[40px] md:text-[56px] font-bold text-foreground tracking-[-1px] leading-[1.05]">
          AEO CITATION<br />INTELLIGENCE.
        </h1>
        <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] max-w-[600px] leading-[1.6] mt-1">
          MEASURE CITATION SHARE, AI TRUST INDEX™, AND MENTION QUALITY ACROSS AI ENGINES. GET ENGINE-SPECIFIC PLAYBOOKS AND AI AUTHORITY GAP™ ANALYSIS TO CLOSE THE GAP.
        </p>
      </div>

      {/* Scan Form */}
      <div className="flex flex-col gap-6 p-8 bg-[var(--card)] border border-[var(--border)] mb-10 max-w-[760px]">
        <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[01] // RUN AEO SCAN</span>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex flex-col gap-2 flex-1">
            <label className="font-ibm-mono text-[10px] text-muted-foreground tracking-[2px]">BRAND</label>
            <input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. BestSearch"
              className="h-[44px] px-4 bg-[var(--secondary)] border border-[var(--border)] font-ibm-mono text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:border-[var(--accent)] focus:outline-none" />
          </div>
          <div className="flex flex-col gap-2 flex-1">
            <label className="font-ibm-mono text-[10px] text-muted-foreground tracking-[2px]">CATEGORY / NICHE</label>
            <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. AI visibility tools"
              className="h-[44px] px-4 bg-[var(--secondary)] border border-[var(--border)] font-ibm-mono text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:border-[var(--accent)] focus:outline-none" />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="font-ibm-mono text-[10px] text-muted-foreground tracking-[2px]">AI ENGINES</label>
          <div className="flex flex-wrap gap-2">
            {SURFACES.map((s) => {
              const active = selectedSurfaces.includes(s.id);
              return (
                <button key={s.id} onClick={() => toggleSurface(s.id)}
                  className="h-[36px] px-4 font-ibm-mono text-[11px] font-bold tracking-[1px] border transition-colors"
                  style={{ backgroundColor: active ? "var(--accent)" : "var(--secondary)", borderColor: active ? "var(--accent)" : "var(--border)", color: active ? "var(--background)" : "var(--muted-foreground)" }}>
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center gap-3 cursor-pointer w-fit">
          <div
            className="w-[40px] h-[22px] relative transition-colors"
            style={{ backgroundColor: useIndustry ? "var(--accent)" : "var(--secondary)", border: "1px solid var(--border)" }}
            onClick={() => setUseIndustry((p) => !p)}
          >
            <div className="absolute top-[3px] w-[14px] h-[14px] bg-[var(--foreground)] transition-all"
              style={{ left: useIndustry ? "22px" : "3px" }} />
          </div>
          <span className="font-ibm-mono text-[11px] text-foreground tracking-[1px]">USE INDUSTRY-SPECIFIC PROMPTS</span>
        </label>

        {error && <p className="font-ibm-mono text-[11px] text-red-400 tracking-[1px]">{error}</p>}

        <button onClick={runScan} disabled={loading}
          className="h-[48px] bg-[var(--accent)] font-grotesk text-[13px] font-bold text-[var(--background)] tracking-[2px] hover:opacity-90 disabled:opacity-50">
          {loading ? "SCANNING..." : "RUN AEO SCAN →"}
        </button>
      </div>

      {data && (
        <div className="flex flex-col gap-10">

          {/* Score overview row */}
          <div className="flex flex-col md:flex-row gap-4">
            {data.surface_results.map((sr) => (
              <div key={sr.surface} className="flex flex-col items-center gap-3 p-6 bg-[var(--card)] border border-[var(--border)] flex-1">
                <span className="font-ibm-mono text-[9px] font-bold text-[var(--accent)] tracking-[2px] uppercase">{sr.surface}</span>
                <div className="flex gap-4 items-center">
                  <ScoreRing score={sr.overall_citation_share} label="CITATION" />
                  <ScoreRing score={sr.ai_trust_index} label="TRUST IDX" />
                </div>
                {/* Mention quality bar */}
                <div className="w-full flex flex-col gap-1">
                  <div className="flex justify-between font-ibm-mono text-[9px] text-muted-foreground">
                    <span>EXPLICIT {sr.mention_quality.explicit_count}</span>
                    <span>PASSIVE {sr.mention_quality.passive_count}</span>
                    <span>NEG {sr.mention_quality.negative_count}</span>
                  </div>
                  <div className="w-full h-[4px] flex gap-[1px]">
                    {[
                      { pct: (sr.mention_quality.explicit_count / Math.max(sr.mention_quality.explicit_count + sr.mention_quality.passive_count + sr.mention_quality.negative_count, 1)) * 100, color: "#34d399" },
                      { pct: (sr.mention_quality.passive_count / Math.max(sr.mention_quality.explicit_count + sr.mention_quality.passive_count + sr.mention_quality.negative_count, 1)) * 100, color: "var(--accent)" },
                      { pct: (sr.mention_quality.negative_count / Math.max(sr.mention_quality.explicit_count + sr.mention_quality.passive_count + sr.mention_quality.negative_count, 1)) * 100, color: "#f87171" },
                    ].map((seg, i) => (
                      <div key={i} className="h-full transition-all" style={{ width: `${seg.pct}%`, backgroundColor: seg.color }} />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Funnel stage breakdown */}
          <div className="flex flex-col gap-4 p-8 bg-[var(--card)] border border-[var(--border)]">
            <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[02] // CITATION SHARE BY FUNNEL STAGE</span>
            {data.surface_results[0]?.cluster_results.map((c) => {
              const allShares = data.surface_results.map((sr) => sr.cluster_results.find((r) => r.cluster_id === c.cluster_id)?.citation_share ?? 0);
              const avgShare = allShares.length > 0 ? Math.round(allShares.reduce((a, b) => a + b) / allShares.length * 100) : 0;
              return (
                <div key={c.cluster_id} className="flex flex-col gap-[6px]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-ibm-mono text-[10px] font-bold tracking-[2px] uppercase px-2 py-1 border"
                        style={{ color: FUNNEL_COLORS[c.cluster_id] ?? "var(--accent)", borderColor: FUNNEL_COLORS[c.cluster_id] ?? "var(--accent)" }}>
                        {c.cluster_id}
                      </span>
                      <span className="font-ibm-mono text-[11px] text-foreground tracking-[1px]">{c.cluster_id}</span>
                    </div>
                    <span className="font-ibm-mono text-[13px] font-bold" style={{ color: FUNNEL_COLORS[c.cluster_id] ?? "var(--accent)" }}>
                      {avgShare}%
                    </span>
                  </div>
                  <Bar pct={avgShare} color={FUNNEL_COLORS[c.cluster_id] ?? "var(--accent)"} />
                </div>
              );
            })}
          </div>

          {/* AI Authority Gap™ */}
          {data.surface_results.some((sr) => sr.authority_gaps.length > 0) && (
            <div className="flex flex-col gap-4">
              <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[03] // AI AUTHORITY GAP™ — DOMAINS YOU NEED TO WIN</span>
              <p className="font-ibm-mono text-[11px] text-muted-foreground tracking-[1px] leading-[1.6]">
                THESE DOMAINS ARE CITED BY AI ENGINES IN RESPONSES WHERE YOUR BRAND WAS MISSING. EARNING A PRESENCE HERE DIRECTLY CLOSES YOUR CITATION GAP.
              </p>
              <div className="flex flex-col gap-[2px]">
                {data.surface_results.flatMap((sr) =>
                  sr.authority_gaps.slice(0, 3).map((gap) => ({
                    ...gap,
                    surface: sr.surface,
                  }))
                ).slice(0, 8).map((gap, i) => (
                  <div key={i} className="flex flex-col gap-2 p-5 bg-[var(--secondary)] border-l-2"
                    style={{ borderLeftColor: gap.priority === "critical" ? "#f87171" : gap.priority === "high" ? "var(--accent)" : "var(--border)" }}>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-ibm-mono text-[12px] font-bold text-foreground">{gap.domain}</span>
                      <span className="font-ibm-mono text-[9px] px-2 py-1 border"
                        style={{ color: gap.priority === "critical" ? "#f87171" : gap.priority === "high" ? "var(--accent)" : "var(--muted-foreground)", borderColor: gap.priority === "critical" ? "#f87171" : gap.priority === "high" ? "var(--accent)" : "var(--border)" }}>
                        {gap.priority.toUpperCase()} · AUTH {gap.authority_weight}×
                      </span>
                      <span className="font-ibm-mono text-[9px] text-muted-foreground uppercase">{gap.surface}</span>
                    </div>
                    <p className="font-ibm-mono text-[11px] text-muted-foreground leading-[1.6] tracking-[0.5px]">{gap.action}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Engine playbook */}
          <div className="flex flex-col gap-4">
            <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[04] // ENGINE-SPECIFIC PLAYBOOK</span>
            {data.recommendations.map((group) => (
              <div key={group.surface} className="flex flex-col gap-2">
                <div className="flex items-center gap-4 py-2 border-b border-[var(--border)]">
                  <span className="font-grotesk text-[12px] font-bold text-foreground tracking-[2px] uppercase">{group.surface}</span>
                  <span className="font-ibm-mono text-[11px] font-bold" style={{ color: scoreColor(group.share) }}>
                    {group.share}% CITATION
                  </span>
                  <span className="font-ibm-mono text-[11px]" style={{ color: scoreColor(group.trust_index) }}>
                    {group.trust_index} TRUST IDX™
                  </span>
                </div>
                {group.recommendations.map((rec, i) => (
                  <div key={i} className="flex flex-col gap-2 p-4 bg-[var(--card)] border border-[var(--border)]">
                    <div className="flex items-start justify-between gap-4">
                      <p className="font-grotesk text-[13px] font-bold text-foreground leading-[1.4]">{rec.action}</p>
                      <div className="flex gap-2 shrink-0">
                        <span className="font-ibm-mono text-[9px] font-bold px-2 py-1"
                          style={{ backgroundColor: rec.impact === "high" ? "var(--accent)" : "var(--secondary)", color: rec.impact === "high" ? "var(--background)" : "var(--foreground)" }}>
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

          {/* Content tactics */}
          <div className="flex flex-col gap-4">
            <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[05] // 5 CONTENT TACTICS THAT MOVE CITATIONS</span>
            <p className="font-ibm-mono text-[11px] text-muted-foreground tracking-[1px] leading-[1.6]">
              SURFACE-AGNOSTIC AEO CONTENT FIXES. THESE APPLY TO EVERY PAGE YOU WANT CITED.
            </p>
            <div className="flex flex-col gap-[2px]">
              {data.content_tactics.map((tac, i) => (
                <div key={i} className="flex gap-4 p-4 bg-[var(--secondary)] border border-[var(--border)]">
                  <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] shrink-0 w-[24px]">0{i + 1}</span>
                  <div className="flex flex-col gap-1">
                    <p className="font-grotesk text-[13px] font-bold text-foreground">{tac.action}</p>
                    <p className="font-ibm-mono text-[11px] text-muted-foreground leading-[1.6]">{tac.why}</p>
                  </div>
                  <div className="shrink-0 ml-auto">
                    <span className="font-ibm-mono text-[9px] font-bold px-2 py-1"
                      style={{ backgroundColor: tac.impact === "high" ? "var(--accent)" : "var(--secondary)", color: tac.impact === "high" ? "var(--background)" : "var(--foreground)" }}>
                      {tac.impact.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Page AEO Scorer */}
      <div className="flex flex-col gap-6 p-8 bg-[var(--card)] border border-[var(--border)] mt-12 max-w-[760px]">
        <div className="flex flex-col gap-1">
          <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[06] // PAGE AEO READINESS SCORER</span>
          <p className="font-ibm-mono text-[11px] text-muted-foreground tracking-[1px] leading-[1.6]">
            CHECKS: DIRECT ANSWER LEDE · ENTITY DENSITY · FAQPAGE SCHEMA (2.3× CITATION RATE) · ARTICLE SCHEMA · ORIGINAL DATA · FRESHNESS SIGNALS
          </p>
        </div>
        <div className="flex gap-3">
          <input value={scoreUrl} onChange={(e) => setScoreUrl(e.target.value)}
            placeholder="https://example.com/blog/best-crm-tools"
            className="flex-1 h-[44px] px-4 bg-[var(--secondary)] border border-[var(--border)] font-ibm-mono text-[12px] text-foreground placeholder:text-muted-foreground/50 focus:border-[var(--accent)] focus:outline-none" />
          <button onClick={runPageScore} disabled={scoring}
            className="h-[44px] px-6 bg-[var(--accent)] font-grotesk text-[11px] font-bold text-[var(--background)] tracking-[2px] hover:opacity-90 disabled:opacity-50">
            {scoring ? "..." : "SCORE"}
          </button>
        </div>

        {pageScore && (
          <div className="flex flex-col gap-4 pt-2">
            <div className="flex items-center gap-4">
              <span className="font-grotesk text-[48px] font-bold" style={{ color: scoreColor(pageScore.overall_score) }}>
                {pageScore.overall_score}
              </span>
              <div className="flex flex-col">
                <span className="font-ibm-mono text-[11px] text-muted-foreground tracking-[1px]">/ 100 AEO READINESS</span>
                {pageScore.entity_density > 0 && (
                  <span className="font-ibm-mono text-[10px] text-foreground tracking-[1px]">
                    ENTITY DENSITY: {pageScore.entity_density} / 100 WORDS
                  </span>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "DIRECT ANSWER LEDE", pass: pageScore.has_direct_answer_lede, note: "first 150 words" },
                { label: "FAQPAGE SCHEMA", pass: pageScore.has_faq_schema, note: "2.3× citation rate" },
                { label: "ARTICLE SCHEMA", pass: pageScore.has_article_schema, note: "content type signal" },
                { label: "ORIGINAL DATA", pass: pageScore.has_original_data, note: "proprietary stats" },
              ].map((check) => (
                <div key={check.label} className="flex items-center gap-2 p-3 bg-[var(--secondary)] border border-[var(--border)]">
                  <span style={{ color: check.pass ? "#34d399" : "#f87171" }} className="text-[14px] shrink-0">
                    {check.pass ? "✓" : "✗"}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-ibm-mono text-[10px] text-foreground tracking-[1px]">{check.label}</span>
                    <span className="font-ibm-mono text-[9px] text-muted-foreground">{check.note}</span>
                  </div>
                </div>
              ))}
            </div>
            {pageScore.issues.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">ISSUES TO FIX</span>
                {pageScore.issues.map((issue, i) => (
                  <div key={i} className="flex gap-3 p-3 bg-[var(--secondary)] border-l-2 border-l-[var(--accent)]">
                    <p className="font-ibm-mono text-[11px] text-foreground leading-[1.5]">{issue}</p>
                  </div>
                ))}
              </div>
            )}
            {pageScore.last_updated_days_ago !== null && (
              <p className="font-ibm-mono text-[11px] text-muted-foreground tracking-[1px]">
                LAST UPDATED: {pageScore.last_updated_days_ago} DAYS AGO — {pageScore.last_updated_days_ago <= 90 ? "FRESH ✓" : "STALE — UPDATE RECOMMENDED"}
              </p>
            )}
          </div>
        )}
      </div>
      </div>
    </main>
  );
}
