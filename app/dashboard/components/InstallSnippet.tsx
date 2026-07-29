"use client";

import { useState } from "react";

export default function InstallSnippet({ websiteId }: { websiteId: string }) {
  const [copied, setCopied] = useState(false);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const snippet = `<script async src="${origin}/track.js" data-website-id="${websiteId}"></script>`;

  const copy = () => {
    navigator.clipboard.writeText(snippet).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="border border-[var(--border)] bg-[var(--card)] p-6">
      <h3 className="font-grotesk text-[15px] font-bold text-[var(--foreground)] tracking-[0.5px]">
        Install the tracking snippet
      </h3>
      <p className="font-ibm-mono text-[11px] text-[var(--muted-foreground)] mt-1 max-w-[520px]">
        Paste this into your site&apos;s <code>&lt;head&gt;</code>. Data starts appearing here within a few minutes
        of your next visitor.
      </p>
      <div className="mt-4 flex items-start gap-2">
        <pre className="flex-1 min-w-0 overflow-x-auto p-3 bg-[var(--secondary)] border border-[var(--border)] font-ibm-mono text-[11px] text-[var(--foreground)]">
          {snippet}
        </pre>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 font-ibm-mono text-[11px] tracking-[1px] px-3 py-3 border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-foreground)] transition-colors"
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
    </div>
  );
}
