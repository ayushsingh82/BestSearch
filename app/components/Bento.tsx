import SectionHeader from "./SectionHeader";

export default function Bento() {
  return (
    <section className="flex flex-col w-full bg-[var(--card)] py-16 px-6 md:py-[100px] md:px-[120px] gap-10 md:gap-[48px]">
      <SectionHeader
        label="[05] // CAPABILITIES"
        title={"EVERY TOOL\nGEO DEMANDS."}
        titleWidth="w-full max-w-[800px]"
      />

      <div className="flex flex-col w-full gap-[2px]">
        {/* Row 1 */}
        <div className="flex flex-col md:flex-row w-full gap-[2px]">
          {/* Bento A */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[320px] bg-[var(--secondary)] border-2 border-[var(--accent)] w-full md:flex-1">
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[01]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-foreground tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"MULTI-ENGINE\nCOVERAGE"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] leading-[1.6]">
              ONE SCAN HITS CHATGPT, PERPLEXITY, GEMINI, CLAUDE, AND COPILOT. SEE HOW YOU RANK ON EACH ENGINE SIDE BY SIDE.
            </p>
            <div className="flex items-center justify-center h-[28px] px-[12px] bg-[var(--accent)] w-fit">
              <span className="font-ibm-mono text-[10px] font-bold text-[var(--background)] tracking-[2px]">[LIVE]</span>
            </div>
          </div>

          {/* Bento B */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[320px] bg-[var(--secondary)] border border-[var(--border)] w-full md:flex-1">
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[02]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-foreground tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"CITATION\nAUTHORITY"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] leading-[1.6]">
              SEE WHICH DOMAINS AI CITES WHEN ANSWERING IN YOUR CATEGORY. CLOSE THE GAP BETWEEN YOU AND CITED COMPETITORS.
            </p>
          </div>

          {/* Bento C */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[320px] bg-[var(--background)] border border-[var(--border)] w-full md:flex-1">
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[03]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-foreground tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"AI TRAFFIC\nBLUEPRINT"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] leading-[1.6]">
              GA4 INTEGRATION + CRAWLER LOGS. PRECISE AI-DRIVEN REVENUE ATTRIBUTION. REAL INSIGHTS.
            </p>
            <div className="flex items-center justify-center h-[28px] px-[12px] bg-[var(--card)] border border-[var(--accent)] w-fit">
              <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[OPEN]</span>
            </div>
          </div>
        </div>

        {/* Row 2 */}
        <div className="flex flex-col md:flex-row w-full gap-[2px]">
          {/* Bento D */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[260px] bg-[var(--secondary)] border border-[var(--border)] w-full md:flex-1">
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[04]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-foreground tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"5M+ PROMPT\nLIBRARY"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] leading-[1.6]">
              INDUSTRY-SPECIFIC QUERIES. ENTERPRISE-GRADE VISIBILITY TESTING. UNLOCK REAL AI QUERIES.
            </p>
          </div>

          {/* Bento E */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[260px] bg-[var(--secondary)] border-2 border-[var(--accent)] w-full md:flex-1">
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[05]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-foreground tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"COMPETITOR\nBATTLEMAP"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] leading-[1.6]">
              SEE RIVALS' AI RANKINGS CHANGE IN REAL-TIME. STEAL THEIR PLAYBOOK. WIN THE AI SEARCH ERA.
            </p>
            <div className="flex items-center justify-center h-[28px] px-[12px] bg-[var(--card)] border border-[var(--accent)] w-fit">
              <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[LIVE]</span>
            </div>
          </div>

          {/* Bento F */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[260px] bg-[var(--background)] border border-[var(--border)] w-full md:flex-1">
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[06]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-foreground tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"TRAFFIC IMPACT\nANALYTICS"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] leading-[1.6]">
              AI REFERRAL TRAFFIC. GPTBOT, CLAUDEBOT DETECTION. CORRELATE WITH REVENUE. REAL INSIGHTS.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
