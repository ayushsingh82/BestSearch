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
  bgColor = "#111111",
  borderColor = "#2D2D2D",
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
        className="flex items-center justify-center h-[28px] px-[12px] bg-[#1A1A1A] border w-fit"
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
        title={"PROMPT INTELLIGENCE.\nAI VISIBILITY. TRAFFIC IMPACT."}
        subtitle="THE COMPLETE GEO PLATFORM FOR MODERN MARKETERS."
      />

      <div className="flex flex-col md:flex-row w-full gap-[2px]">
        <FeatureCard
          iconColor="var(--accent)"
          title="Prompt Intelligence"
          description="Unlock millions of real AI queries. Align content with what users actually ask AI every day."
          tag="Discover Prompts →"
          tagColor="var(--accent)"
          borderColor="var(--accent)"
          tagHref="/features/prompts"
        />
        <FeatureCard
          iconColor="var(--accent)"
          title="AI Visibility Score™"
          description="Know exactly where your brand ranks in AI answers vs. competitors. Track citations, mentions, and share-of-voice."
          tag="See Your Score →"
          tagColor="var(--accent)"
          bgColor="#0F0F0F"
          borderColor="var(--accent)"
          tagHref="/visibility"
        />
        <FeatureCard
          iconColor="var(--accent)"
          title="Traffic Impact Analytics"
          description="Measure AI referral traffic, detect crawlers (GPTBot, ClaudeBot), correlate with organic decline. Real revenue insights."
          tag="Track Impact →"
          tagColor="var(--accent)"
          borderColor="var(--accent)"
          tagHref="/analytics"
        />
      </div>
    </section>
  );
}
