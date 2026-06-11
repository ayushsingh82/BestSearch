"use client";

import GlitchText from "./GlitchText";

export default function FinalCTA() {
  return (
    <section className="flex flex-col items-center w-full bg-[var(--background)] py-16 px-6 md:p-[120px] gap-10 md:gap-[48px] border-t-2 border-t-[var(--accent)]">
      {/* Badge */}
      <div className="flex items-center justify-center gap-[8px] h-[32px] px-[16px] bg-[var(--secondary)] border-2 border-[var(--accent)]">
        <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[2px]">
          <GlitchText text="[Get Started]" speed={30} />
        </span>
      </div>

      {/* Title */}
      <h2 className="font-grotesk text-[44px] md:text-[80px] font-bold text-[var(--foreground)] tracking-[-2px] leading-none text-center w-full max-w-[1000px] whitespace-pre-line">
        <GlitchText text={"FROM €89/MONTH.\n7-DAY FREE TRIAL."} speed={40} delay={200} />
      </h2>

      {/* Subtitle */}
      <p className="font-ibm-mono text-[10px] md:text-[14px] text-[var(--muted-foreground)] tracking-[0.5px] md:tracking-[2px] text-center text-pretty w-full max-w-[700px] px-2">
        <GlitchText text="SCALE AI VISIBILITY. TRACK, ANALYZE, OPTIMIZE. NO CREDIT CARD REQUIRED." speed={20} delay={450} />
      </p>

      {/* CTAs */}
      <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-[16px] w-full sm:w-auto">
        <button className="flex items-center justify-center w-full sm:w-[260px] h-[64px] bg-[var(--accent)] hover:opacity-90 transition-colors">
          <span className="font-grotesk text-[13px] font-bold text-[var(--background)] tracking-[2px]">
            Get Started →
          </span>
        </button>
        <button className="flex items-center justify-center w-full sm:w-[220px] h-[64px] bg-[var(--background)] border-2 border-[var(--border)] hover:border-[var(--muted-foreground)] transition-colors">
          <span className="font-ibm-mono text-[12px] text-[var(--muted-foreground)] tracking-[2px]">
            Get a Demo
          </span>
        </button>
      </div>
    </section>
  );
}
