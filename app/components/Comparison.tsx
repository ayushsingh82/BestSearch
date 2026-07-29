import SectionHeader from "./SectionHeader";

const rows = [
  {
    feature: "MULTI-ENGINE COVERAGE (5)",
    detail: "One scan hits Perplexity, ChatGPT (chat + search), Gemini, and Claude — not just one engine bolted onto an SEO suite.",
  },
  {
    feature: "CITATION URL + GAP DOMAINS",
    detail: "See the exact domains AI models cite, and which ones cite competitors but not you.",
  },
  {
    feature: "PER-ENGINE ROOT-CAUSE DIAGNOSIS",
    detail: "Not just \"you're missing\" — why, per engine: knowledge cutoff, entity disambiguation, authority gap.",
  },
  {
    feature: "PURE GEO, NO SEO-SUITE BLOAT",
    detail: "Built for AI-answer visibility from the ground up, not a tab bolted onto a legacy SEO tool.",
  },
  {
    feature: "SELF-SERVE FREEMIUM",
    detail: "3 free scans a month, no credit card. Upgrade only when you need unlimited.",
  },
];

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default function Comparison() {
  return (
    <section id="comparison" className="flex flex-col w-full bg-[var(--background)] py-16 px-6 md:py-[100px] md:px-[120px] gap-12 md:gap-[64px]">
      <SectionHeader
        label="[06] // WHY GEO-NATIVE"
        title={"GEO AS THE\nCORE PRODUCT."}
        subtitle="MOST GEO TOOLS ARE ONE TAB INSIDE A BROADER SEO SUITE, OR TRACK MENTIONS WITHOUT EXPLAINING WHY YOU'RE MISSING. WE DO NEITHER."
      />

      <div className="flex flex-col w-full border border-[var(--border)]">
        {rows.map((row, i) => (
          <div
            key={row.feature}
            className={`flex items-start md:items-center gap-4 md:gap-8 px-6 md:px-[32px] py-5 md:py-6 ${
              i < rows.length - 1 ? "border-b border-b-[var(--border)]" : ""
            } ${i % 2 === 1 ? "bg-[var(--card)]" : ""}`}
          >
            <div className="flex items-center justify-center w-[36px] h-[36px] shrink-0 bg-[var(--secondary)] border border-[var(--accent)]/40">
              <CheckIcon />
            </div>
            <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-6 flex-1 min-w-0">
              <span className="font-grotesk text-[13px] font-bold text-foreground tracking-[1px] md:w-[340px] shrink-0">
                {row.feature}
              </span>
              <span className="font-ibm-mono text-[12px] text-muted-foreground tracking-[0.5px] leading-relaxed">
                {row.detail}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
