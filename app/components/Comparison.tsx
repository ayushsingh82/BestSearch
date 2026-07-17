import SectionHeader from "./SectionHeader";

const rows = [
  { feature: "MULTI-ENGINE COVERAGE (5)", pc: "[✓]", figma: "[—]", sketch: "[✓]", framer: "[✗]" },
  { feature: "CITATION URL + GAP DOMAINS", pc: "[✓]", figma: "[✗]", sketch: "[—]", framer: "[✗]" },
  { feature: "PER-ENGINE ROOT-CAUSE DIAGNOSIS", pc: "[✓]", figma: "[✗]", sketch: "[✗]", framer: "[✗]" },
  { feature: "PURE GEO, NO SEO-SUITE BLOAT", pc: "[✓]", figma: "[✗]", sketch: "[✓]", framer: "[✗]" },
  { feature: "SELF-SERVE FREEMIUM", pc: "[✓]", figma: "[✓]", sketch: "[✗]", framer: "[—]" },
];

function cellStyle(val: string) {
  if (val === "[✓]") return "font-bold text-[14px]";
  if (val === "[✗]") return "text-muted-foreground/70 text-[13px]";
  if (val === "[—]") return "text-muted-foreground/70 text-[13px]";
  return "text-muted-foreground/70 text-[10px]";
}

function cellColor(val: string) {
  if (val === "[✓]") return "text-[var(--accent)]";
  return "text-muted-foreground/70";
}

export default function Comparison() {
  return (
    <section id="comparison" className="flex flex-col w-full bg-[var(--background)] py-16 px-6 md:py-[100px] md:px-[120px] gap-12 md:gap-[64px]">
      <SectionHeader
        label="[06] // VS. THE REST"
        title={"GEO AS THE\nCORE PRODUCT."}
        subtitle="MOST GEO TOOLS ARE ONE TAB INSIDE A BROADER SEO SUITE, OR TRACK MENTIONS WITHOUT EXPLAINING WHY YOU'RE MISSING. WE DO NEITHER."
      />

      {/* Desktop table */}
      <div className="hidden md:flex flex-col w-full border border-[var(--border)]">
        {/* Header */}
        <div className="flex w-full h-[56px] bg-[var(--card)] border-b-2 border-b-[var(--accent)]">
          <div className="flex items-center w-[400px] shrink-0 px-[32px] border-r border-r-[var(--border)]">
            <span className="font-grotesk text-[11px] font-bold text-muted-foreground tracking-[2px]">FEATURE</span>
          </div>
          <div className="flex items-center flex-1 px-[32px] bg-[var(--secondary)] border-r border-r-[var(--border)]">
            <span className="font-grotesk text-[11px] font-bold text-[var(--accent)] tracking-[2px]">BESTSEARCH</span>
          </div>
          {["NOVELTY SEO", "PEEC AI", "DIY / SHEETS"].map((tool, i) => (
            <div key={tool} className={`flex items-center flex-1 px-[32px] ${i < 2 ? "border-r border-r-[var(--border)]" : ""}`}>
              <span className="font-grotesk text-[11px] font-bold text-muted-foreground tracking-[2px]">{tool}</span>
            </div>
          ))}
        </div>

        {/* Data rows */}
        {rows.map((row, i) => (
          <div key={row.feature} className={`flex w-full h-[56px] ${i < rows.length - 1 ? "border-b border-b-[var(--border)]" : ""}`}>
            <div className="flex items-center w-[400px] shrink-0 px-[32px] border-r border-r-[var(--border)]">
              <span className="font-ibm-mono text-[12px] text-foreground tracking-[1px]">{row.feature}</span>
            </div>
            <div className="flex items-center flex-1 px-[32px] bg-[var(--secondary)] border-r border-r-[var(--border)]">
              <span className="font-ibm-mono tracking-[1px] text-[var(--accent)] font-bold text-[14px]">{row.pc}</span>
            </div>
            {[row.figma, row.sketch, row.framer].map((val, j) => (
              <div key={j} className={`flex items-center flex-1 px-[32px] ${j < 2 ? "border-r border-r-[var(--border)]" : ""}`}>
                <span className={`font-ibm-mono tracking-[1px] ${cellStyle(val)} ${cellColor(val)}`}>{val}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Mobile: card-per-feature layout */}
      <div className="flex flex-col md:hidden w-full gap-[2px]">
        {/* Header row */}
        <div className="grid grid-cols-5 bg-[var(--card)] border border-[var(--accent)] border-b-2">
          <div className="col-span-2 px-3 py-3">
            <span className="font-grotesk text-[9px] font-bold text-muted-foreground tracking-[1px]">FEATURE</span>
          </div>
          <div className="px-2 py-3 bg-[var(--secondary)]">
            <span className="font-grotesk text-[9px] font-bold text-[var(--accent)] tracking-[1px]">BS</span>
          </div>
          <div className="px-2 py-3">
            <span className="font-grotesk text-[9px] font-bold text-muted-foreground tracking-[1px]">NSEO</span>
          </div>
          <div className="px-2 py-3">
            <span className="font-grotesk text-[9px] font-bold text-muted-foreground tracking-[1px]">PEEC</span>
          </div>
        </div>
        {rows.map((row, i) => (
          <div key={row.feature} className={`grid grid-cols-5 border border-[var(--border)] ${i % 2 === 0 ? "bg-[var(--background)]" : "bg-[var(--secondary)]"}`}>
            <div className="col-span-2 flex items-center px-3 py-4">
              <span className="font-ibm-mono text-[9px] text-foreground tracking-[1px] leading-[1.4]">{row.feature}</span>
            </div>
            <div className="flex items-center px-2 py-4 bg-[var(--secondary)]">
              <span className="font-ibm-mono text-[12px] text-[var(--accent)] font-bold">{row.pc}</span>
            </div>
            <div className="flex items-center px-2 py-4">
              <span className={`font-ibm-mono text-[11px] ${cellColor(row.figma)}`}>{row.figma}</span>
            </div>
            <div className="flex items-center px-2 py-4">
              <span className={`font-ibm-mono text-[11px] ${cellColor(row.sketch)}`}>{row.sketch}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
