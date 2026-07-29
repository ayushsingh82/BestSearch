"use client";

import { useEffect, useState } from "react";

type SourceDomain = {
  domain: string;
  engines: string[];
  usage_count: number;
  first_seen: string;
  last_seen: string;
};

const ENGINE_LABEL: Record<string, string> = {
  perplexity: "Perplexity",
  openai: "GPT-4o mini",
  gemini: "Gemini",
  claude: "Claude",
  chatgpt_search: "ChatGPT",
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function SourcesPage() {
  const [domains, setDomains] = useState<SourceDomain[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sources")
      .then((r) => r.json())
      .then((d) => setDomains(d.domains ?? []))
      .catch(() => setDomains([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-[calc(100vh-60px)]">
      <div className="max-w-[1000px] mx-auto px-6 py-12 md:px-[48px]">
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="font-grotesk text-[28px] md:text-[36px] font-bold text-[var(--foreground)] tracking-tight">
              Sources
            </h1>
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] mt-1">
              All sources AI models cited across your scan history — outreach opportunities and citation coverage.
            </p>
          </div>

          {loading ? (
            <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)]">Loading…</p>
          ) : domains.length === 0 ? (
            <div className="border border-[var(--border)] bg-[var(--card)] p-8 text-center">
              <p className="font-ibm-mono text-[12px] text-[var(--muted-foreground)]">
                No citations yet. Run a scan with Perplexity selected in Overview — it returns the source URLs AI
                pulls from when answering.
              </p>
            </div>
          ) : (
            <div className="border border-[var(--border)] overflow-hidden overflow-x-auto">
              <table className="w-full border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-[var(--secondary)] border-b border-[var(--border)]">
                    <th className="text-left font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
                      Domain
                    </th>
                    <th className="text-left font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
                      AI Models
                    </th>
                    <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
                      Usage Count
                    </th>
                    <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
                      Last Seen
                    </th>
                    <th className="text-right font-ibm-mono text-[11px] text-[var(--muted-foreground)] tracking-[1px] px-4 py-3">
                      First Identified
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {domains.map((d) => (
                    <tr key={d.domain} className="border-b border-[var(--border)] last:border-b-0 hover:bg-[var(--secondary)] transition-colors">
                      <td className="font-grotesk text-[13px] text-[var(--foreground)] px-4 py-3">
                        <a href={`https://${d.domain}`} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent)] hover:underline">
                          {d.domain}
                        </a>
                      </td>
                      <td className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] px-4 py-3">
                        {d.engines.map((e) => ENGINE_LABEL[e] ?? e).join(", ")}
                      </td>
                      <td className="font-ibm-mono text-[12px] text-[var(--accent)] px-4 py-3 text-right">
                        {d.usage_count}
                      </td>
                      <td className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] px-4 py-3 text-right whitespace-nowrap">
                        {fmtDate(d.last_seen)}
                      </td>
                      <td className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] px-4 py-3 text-right whitespace-nowrap">
                        {fmtDate(d.first_seen)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
