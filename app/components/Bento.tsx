import SectionHeader from "./SectionHeader";

function IconEngines() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <circle cx="9" cy="9" r="4" stroke="var(--accent)" strokeWidth="1.6" />
      <circle cx="27" cy="9" r="4" stroke="var(--accent)" strokeWidth="1.6" opacity="0.6" />
      <circle cx="9" cy="27" r="4" stroke="var(--accent)" strokeWidth="1.6" opacity="0.6" />
      <circle cx="27" cy="27" r="4" fill="var(--accent)" />
    </svg>
  );
}

function IconCitation() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <rect x="5" y="9" width="16" height="12" rx="1" stroke="var(--accent)" strokeWidth="1.6" />
      <path d="M21 15h6M27 15l-4-4M27 15l-4 4" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconDiagnosis() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <circle cx="15" cy="15" r="9" stroke="var(--accent)" strokeWidth="1.6" />
      <path d="M21.5 21.5 29 29" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M15 11v5l3 2" stroke="var(--accent)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
    </svg>
  );
}

function IconBranch() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <circle cx="8" cy="8" r="3" stroke="var(--accent)" strokeWidth="1.6" />
      <circle cx="8" cy="28" r="3" stroke="var(--accent)" strokeWidth="1.6" opacity="0.7" />
      <circle cx="28" cy="18" r="3" fill="var(--accent)" />
      <path d="M11 8h6a4 4 0 0 1 4 4v0a4 4 0 0 0 4 4h0M11 28h6a4 4 0 0 0 4-4v0a4 4 0 0 1 4-4h0" stroke="var(--accent)" strokeWidth="1.4" fill="none" />
    </svg>
  );
}

function IconScoreStack() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <rect x="6" y="20" width="6" height="10" fill="var(--accent)" opacity="0.5" />
      <rect x="15" y="12" width="6" height="18" fill="var(--accent)" opacity="0.8" />
      <rect x="24" y="6" width="6" height="24" fill="var(--accent)" />
    </svg>
  );
}

function IconVolatility() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <path d="M4 20l6-10 6 14 6-18 6 10 6-6" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export default function Bento() {
  return (
    <section className="flex flex-col w-full bg-[var(--background)] py-16 px-6 md:py-[100px] md:px-[120px] gap-10 md:gap-[48px]">
      <SectionHeader
        label="[05] // CAPABILITIES"
        title={"EVERY TOOL\nGEO DEMANDS."}
        titleWidth="w-full max-w-[800px]"
      />

      <div className="flex flex-col w-full gap-[2px]">
        {/* Row 1 */}
        <div className="flex flex-col md:flex-row w-full gap-[2px]">
          {/* Bento A */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[320px] bg-[var(--card)] border-2 border-[var(--accent)] w-full md:flex-1">
            <IconEngines />
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[01]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-foreground tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"MULTI-ENGINE\nCOVERAGE"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] leading-[1.6]">
              ONE SCAN HITS PERPLEXITY, CHATGPT (CHAT + SEARCH), GEMINI, AND CLAUDE. SEE HOW YOU RANK ON EACH ENGINE SIDE BY SIDE.
            </p>
            <div className="flex items-center justify-center h-[28px] px-[12px] bg-[var(--accent)] w-fit">
              <span className="font-ibm-mono text-[10px] font-bold text-[var(--background)] tracking-[2px]">[LIVE]</span>
            </div>
          </div>

          {/* Bento B */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[320px] bg-[var(--background)] border border-[var(--border)] w-full md:flex-1">
            <IconCitation />
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[02]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-foreground tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"CITATION\nAUTHORITY"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] leading-[1.6]">
              SEE WHICH DOMAINS AI CITES WHEN ANSWERING IN YOUR CATEGORY. CLOSE THE GAP BETWEEN YOU AND CITED COMPETITORS.
            </p>
          </div>

          {/* Bento C */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[320px] bg-[var(--card)] border border-[var(--border)] w-full md:flex-1">
            <IconDiagnosis />
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[03]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-foreground tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"WHY AM I\nMISSING?"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] leading-[1.6]">
              PER-ENGINE ROOT-CAUSE DIAGNOSIS: KNOWLEDGE CUTOFF, ENTITY DISAMBIGUATION, AUTHORITY GAP. NOT JUST THAT YOU&apos;RE MISSING — WHY.
            </p>
            <div className="flex items-center justify-center h-[28px] px-[12px] bg-[var(--card)] border border-[var(--accent)] w-fit">
              <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[OPEN]</span>
            </div>
          </div>
        </div>

        {/* Row 2 */}
        <div className="flex flex-col md:flex-row w-full gap-[2px]">
          {/* Bento D */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[260px] bg-[var(--background)] border border-[var(--border)] w-full md:flex-1">
            <IconBranch />
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[04]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-foreground tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"15 INTENT\nVARIATIONS"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] leading-[1.6]">
              EVERY QUERY EXPANDS INTO 15 COMMERCIAL, COMPARISON, LOCAL, REVIEW, AND LIST-INTENT VARIATIONS — AUTOMATICALLY, EVERY SCAN.
            </p>
          </div>

          {/* Bento E */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[260px] bg-[var(--card)] border-2 border-[var(--accent)] w-full md:flex-1">
            <IconScoreStack />
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[05]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-foreground tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"GLOBAL +\nCONSENSUS SCORE"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] leading-[1.6]">
              A WEIGHTED GLOBAL LEADERBOARD PLUS A CONSENSUS SCORE THAT REWARDS ENTITIES EVERY ENGINE AGREES ON.
            </p>
            <div className="flex items-center justify-center h-[28px] px-[12px] bg-[var(--card)] border border-[var(--accent)] w-fit">
              <span className="font-ibm-mono text-[10px] font-bold text-[var(--accent)] tracking-[2px]">[LIVE]</span>
            </div>
          </div>

          {/* Bento F */}
          <div className="flex flex-col gap-5 p-8 md:p-[40px] md:h-[260px] bg-[var(--background)] border border-[var(--border)] w-full md:flex-1">

            <IconVolatility />
            <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">[06]</span>
            <h3 className="font-grotesk text-[24px] md:text-[28px] font-bold text-foreground tracking-[-1px] leading-[1.1] whitespace-pre-line">
              {"VOLATILITY\nTRACKING"}
            </h3>
            <p className="font-ibm-mono text-[12px] text-muted-foreground tracking-[1px] leading-[1.6]">
              TOP-3 RANK VARIANCE ACROSS YOUR LAST 5 SCANS. KNOW IF YOUR VISIBILITY IS STABLE OR SWINGING BEFORE IT SURPRISES YOU.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
