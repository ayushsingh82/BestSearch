import SectionHeader from "./SectionHeader";

export default function Bento() {
  return (
    <section className="flex flex-col w-full bg-[#0D0D0D] py-16 px-6 md:py-[100px] md:px-[120px] gap-10 md:gap-[48px]">
      <SectionHeader
        label="[05] // CAPABILITIES"
        title={"ONE DASHBOARD.\nALL AI ENGINES."}
        titleWidth="w-full max-w-[800px]"
      />

      <div className="flex flex-col w-full gap-[2px]">
        {/* Row 1 */}
        <div className="flex flex-col md:flex-row w-full gap-[2px]">
          {/* Bento A */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[320px] bg-[#111111] border-2 border-[var(--accent)] w-full md:flex-1">
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[01]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-light tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"MULTI-ENGINE\nCOVERAGE"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-light-muted tracking-[1px] leading-[1.6]">
              CHATGPT, PERPLEXITY, GEMINI, CLAUDE, COPILOT. TRACK CITATIONS AND RANKINGS IN ONE PLACE.
            </p>
            <div className="flex items-center justify-center h-[28px] px-[12px] bg-[var(--accent)] w-fit">
              <span className="font-ibm-mono text-[10px] font-bold text-[var(--background)] tracking-[2px]">[LIVE]</span>
            </div>
          </div>

          {/* Bento B */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[320px] bg-[#111111] border border-[#2D2D2D] w-full md:flex-1">
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[02]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-light tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"CITATION\nAUTHORITY"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-light-muted tracking-[1px] leading-[1.6]">
              KNOW WHICH SOURCES AI TRUSTS MOST. OPTIMIZE YOUR DOMAIN SIGNALS AND SHARE-OF-VOICE.
            </p>
          </div>

          {/* Bento C */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[320px] bg-[var(--background)] border border-[#2D2D2D] w-full md:flex-1">
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[03]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-light tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"AI TRAFFIC\nBLUEPRINT"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-light-muted tracking-[1px] leading-[1.6]">
              GA4 INTEGRATION + CRAWLER LOGS. PRECISE AI-DRIVEN REVENUE ATTRIBUTION. REAL INSIGHTS.
            </p>
            <div className="flex items-center justify-center h-[28px] px-[12px] bg-[#1A1A1A] border border-[var(--accent)] w-fit">
              <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[OPEN]</span>
            </div>
          </div>
        </div>

        {/* Row 2 */}
        <div className="flex flex-col md:flex-row w-full gap-[2px]">
          {/* Bento D */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[260px] bg-[#111111] border border-[#2D2D2D] w-full md:flex-1">
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[04]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-light tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"5M+ PROMPT\nLIBRARY"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-light-muted tracking-[1px] leading-[1.6]">
              INDUSTRY-SPECIFIC QUERIES. ENTERPRISE-GRADE VISIBILITY TESTING. UNLOCK REAL AI QUERIES.
            </p>
          </div>

          {/* Bento E */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[260px] bg-[#0F0F0F] border-2 border-[var(--accent)] w-full md:flex-1">
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[05]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-light tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"COMPETITOR\nBATTLEMAP"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-light-muted tracking-[1px] leading-[1.6]">
              SEE RIVALS' AI RANKINGS CHANGE IN REAL-TIME. STEAL THEIR PLAYBOOK. WIN THE AI SEARCH ERA.
            </p>
            <div className="flex items-center justify-center h-[28px] px-[12px] bg-[#1A1A1A] border border-[var(--accent)] w-fit">
              <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[LIVE]</span>
            </div>
          </div>

          {/* Bento F */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[260px] bg-[var(--background)] border border-[#2D2D2D] w-full md:flex-1">
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[06]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-light tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"TRAFFIC IMPACT\nANALYTICS"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-light-muted tracking-[1px] leading-[1.6]">
              AI REFERRAL TRAFFIC. GPTBOT, CLAUDEBOT DETECTION. CORRELATE WITH REVENUE. REAL INSIGHTS.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
