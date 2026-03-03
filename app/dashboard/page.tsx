"use client";

import { useState } from "react";
import type { ScanResponse, EngineResult } from "@/app/api/scan/route";

const ENGINE_OPTIONS = [
  { value: "perplexity", label: "Perplexity" },
  { value: "openai", label: "GPT-4o mini" },
  { value: "gemini", label: "Gemini" },
] as const;

export default function DashboardPage() {
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [selectedEngines, setSelectedEngines] = useState<string[]>(["perplexity"]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResponse | null>(null);

  const toggleEngine = (engine: string) => {
    setSelectedEngines((prev) =>
      prev.includes(engine)
        ? prev.filter((e) => e !== engine)
        : [...prev, engine]
    );
  };

  const handleScan = async () => {
    if (!brand.trim() || !category.trim()) {
      setError("Brand and category are required.");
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
          brand: brand.trim(),
          category: category.trim(),
          engines: selectedEngines,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Scan failed");
        return;
      }
      setResult(data as ScanResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pt-[60px]">
      <div className="max-w-[900px] mx-auto px-6 py-12 md:px-[48px]">
        <div className="flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-grotesk text-[28px] md:text-[36px] font-bold text-[var(--foreground)] tracking-tight">
                Dashboard
              </h1>
              <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1">
                Run multi-engine scans (login skipped for testing)
              </p>
            </div>
          </div>

          <div className="border border-[var(--border)] p-8 bg-[#0D0D0D]">
            <h2 className="font-grotesk text-[18px] font-bold text-[var(--foreground)] tracking-[1px]">
              Run a scan
            </h2>
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-2 max-w-[560px]">
              Enter brand and category, select one or more engines, then click Scan. Requires API keys in .env.local per engine.
            </p>

            <div className="mt-6 flex flex-col gap-4">
              <div className="flex flex-wrap gap-4 items-end">
                <div className="flex flex-col gap-1">
                  <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px]">BRAND</span>
                  <input
                    type="text"
                    placeholder="e.g. Nike"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="h-[44px] w-[220px] px-4 bg-[#111] border border-[var(--border)] font-ibm-mono text-[14px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px]">CATEGORY</span>
                  <input
                    type="text"
                    placeholder="e.g. Sneakers"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="h-[44px] w-[220px] px-4 bg-[#111] border border-[var(--border)] font-ibm-mono text-[14px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]"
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
            </div>

            {error && (
              <p className="mt-4 font-ibm-mono text-[12px] text-[var(--destructive)]">
                {error}
              </p>
            )}
          </div>

          {result && (
            <div className="border border-[var(--border)] p-6 bg-[#0D0D0D]">
              <h2 className="font-grotesk text-[18px] font-bold text-[var(--foreground)] tracking-[1px]">
                Results
              </h2>
              <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1">
                {result.brand} · {result.category}
              </p>

              <div className="mt-6 flex flex-wrap gap-6 items-baseline">
                <div>
                  <span className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px]">COMBINED SCORE</span>
                  <p className="font-grotesk text-[32px] font-bold text-[var(--accent)]">
                    {result.combinedScore}%
                  </p>
                </div>
                {Object.entries(result.engines).map(([engine, stats]) => (
                  <EngineCard key={engine} engine={engine} stats={stats} />
                ))}
              </div>

              <pre className="mt-6 p-4 bg-[#111] border border-[var(--border)] font-ibm-mono text-[11px] text-[var(--muted-foreground)] overflow-x-auto rounded">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}

          <div className="border border-[var(--border)] p-6">
            <h2 className="font-grotesk text-[16px] font-bold text-[var(--foreground)] tracking-[1px]">
              Scan history
            </h2>
            <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mt-2">
              Save to Supabase and list here once auth is re-enabled.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function EngineCard({ engine, stats }: { engine: string; stats: EngineResult }) {
  const label = ENGINE_OPTIONS.find((o) => o.value === engine)?.label ?? engine;
  return (
    <div className="border border-[var(--border)] p-4 min-w-[160px] bg-[#111]">
      <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] uppercase">
        {label}
      </p>
      <p className="font-grotesk text-[20px] font-bold text-[var(--foreground)] mt-1">
        {stats.score}%
      </p>
      <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mt-2">
        Mentions: {stats.mentions} · Rate: {stats.mentionRate}% · Avg rank: {stats.avgRank}
      </p>
    </div>
  );
}
