import type { CSSProperties } from "react";
import SectionHeader from "./SectionHeader";

interface FeatureCardProps {
  iconColor: string;
  title: string;
  description: string;
  tag: string;
  tagColor: string;
  tagHref?: string;
  bgColor?: string;
  borderColor?: string;
}

function FeatureCard({
  iconColor,
  title,
  description,
  tag,
  tagColor,
  tagHref,
  bgColor = "var(--card)",
  borderColor = "var(--border)",
}: FeatureCardProps) {
  const tagEl = (
    <span className="font-ibm-mono text-[11px] tracking-[2px]" style={{ color: tagColor }}>
      {tag}
    </span>
  );
  return (
    <div
      className="flex flex-col gap-5 p-8 md:p-[32px] border w-full md:flex-1 md:h-[320px] bg-[var(--feature-bg)] hover:bg-[var(--accent)] transition-colors duration-200"
      style={{ "--feature-bg": bgColor, borderColor } as CSSProperties}
    >
      <div className="w-[40px] h-[40px] shrink-0" style={{ backgroundColor: iconColor }} />
      <h3 className="font-grotesk text-[18px] font-bold text-[var(--foreground)] tracking-[1px] leading-[1.2] whitespace-pre-line">
        {title}
      </h3>
      <p className="font-ibm-mono text-[12px] text-[var(--foreground)]/80 tracking-[1px] leading-[1.6]">
        {description}
      </p>
      <div
        className="flex items-center justify-center h-[28px] px-[12px] bg-[var(--secondary)] border w-fit"
        style={{ borderColor: tagColor }}
      >
        {tagHref ? (
          <a href={tagHref} className="font-ibm-mono text-[11px] tracking-[2px] hover:opacity-90" style={{ color: tagColor }}>
            {tag}
          </a>
        ) : (
          tagEl
        )}
      </div>
    </div>
  );
}

export default function Features() {
  return (
    <section
      id="features"
      className="flex flex-col w-full bg-[var(--background)] py-16 px-6 md:py-[100px] md:px-[120px] gap-12 md:gap-[64px]"
    >
      <SectionHeader
        label="[01] // FEATURES"
        title={"TRACK. DIAGNOSE.\nOUTRANK."}
        subtitle="EVERYTHING YOU NEED TO WIN THE AI SEARCH ERA — IN ONE DASHBOARD."
      />

      <div className="flex flex-col md:flex-row w-full gap-[2px]">
        <FeatureCard
          iconColor="var(--accent)"
          title="Multi-Engine Tracking"
          description="See exactly where your brand appears in ChatGPT, Perplexity, Gemini, and Claude responses — with rank, score, and mention context per engine."
          tag="Run a Scan →"
          tagColor="var(--accent)"
          borderColor="var(--accent)"
          tagHref="/dashboard"
        />
        <FeatureCard
          iconColor="var(--accent)"
          title="AI Visibility Score™"
          description="Your brand's overall presence in AI answers, aggregated across all engines. Track it weekly, compare to competitors, and watch it climb."
          tag="View Dashboard →"
          tagColor="var(--accent)"
          bgColor="var(--card)"
          borderColor="var(--accent)"
          tagHref="/dashboard"
        />
        <FeatureCard
          iconColor="var(--accent)"
          title="GEO Recommendations"
          description="Per-engine root-cause analysis explains why you're missing — and gives you a prioritised fix list with effort and impact estimates."
          tag="Get Your Playbook →"
          tagColor="var(--accent)"
          borderColor="var(--accent)"
          tagHref="/dashboard"
        />
      </div>
    </section>
  );
}
