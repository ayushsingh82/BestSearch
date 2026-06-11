import type { CSSProperties, ReactNode } from "react";
import SectionHeader from "./SectionHeader";

function IconTrack() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" fill="var(--accent)" opacity="0.12" />
      {/* 4 engine nodes in a grid connected to center */}
      <circle cx="10" cy="10" r="3" fill="var(--accent)" />
      <circle cx="30" cy="10" r="3" fill="var(--accent)" opacity="0.6" />
      <circle cx="10" cy="30" r="3" fill="var(--accent)" opacity="0.6" />
      <circle cx="30" cy="30" r="3" fill="var(--accent)" opacity="0.6" />
      <circle cx="20" cy="20" r="4" fill="var(--accent)" />
      <line x1="13" y1="11" x2="17" y2="17" stroke="var(--accent)" strokeWidth="1.2" opacity="0.7" />
      <line x1="27" y1="11" x2="23" y2="17" stroke="var(--accent)" strokeWidth="1.2" opacity="0.5" />
      <line x1="13" y1="29" x2="17" y2="23" stroke="var(--accent)" strokeWidth="1.2" opacity="0.5" />
      <line x1="27" y1="29" x2="23" y2="23" stroke="var(--accent)" strokeWidth="1.2" opacity="0.5" />
    </svg>
  );
}

function IconScore() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" fill="var(--accent)" opacity="0.12" />
      {/* Gauge arc */}
      <path d="M8 28 A13 13 0 1 1 32 28" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" opacity="0.3" fill="none" />
      <path d="M8 28 A13 13 0 0 1 26 11" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Needle */}
      <line x1="20" y1="28" x2="26" y2="13" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="20" cy="28" r="2.5" fill="var(--accent)" />
    </svg>
  );
}

function IconPlaybook() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" fill="var(--accent)" opacity="0.12" />
      {/* Checklist lines */}
      <rect x="8" y="10" width="5" height="5" rx="1" stroke="var(--accent)" strokeWidth="1.5" />
      <line x1="16" y1="12.5" x2="32" y2="12.5" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="8" y="19" width="5" height="5" rx="1" stroke="var(--accent)" strokeWidth="1.5" />
      <polyline points="9.2,21.5 10.8,23 12.8,20" stroke="var(--accent)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="21.5" x2="32" y2="21.5" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <rect x="8" y="28" width="5" height="5" rx="1" stroke="var(--accent)" strokeWidth="1.5" opacity="0.5" />
      <line x1="16" y1="30.5" x2="26" y2="30.5" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
    </svg>
  );
}

interface FeatureCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  tag: string;
  tagColor: string;
  tagHref?: string;
  bgColor?: string;
  borderColor?: string;
}

function FeatureCard({
  icon,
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
      <div className="shrink-0">{icon}</div>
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
          icon={<IconTrack />}
          title="Multi-Engine Tracking"
          description="See exactly where your brand appears in ChatGPT, Perplexity, Gemini, and Claude responses — with rank, score, and mention context per engine."
          tag="Run a Scan →"
          tagColor="var(--accent)"
          borderColor="var(--accent)"
          tagHref="/dashboard"
        />
        <FeatureCard
          icon={<IconScore />}
          title="AI Visibility Score™"
          description="Your brand's overall presence in AI answers, aggregated across all engines. Track it weekly, compare to competitors, and watch it climb."
          tag="View Dashboard →"
          tagColor="var(--accent)"
          bgColor="var(--card)"
          borderColor="var(--accent)"
          tagHref="/dashboard"
        />
        <FeatureCard
          icon={<IconPlaybook />}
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
