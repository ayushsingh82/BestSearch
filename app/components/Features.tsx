import type { CSSProperties, ReactNode } from "react";
import SectionHeader from "./SectionHeader";

function IconTrack() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" fill="currentColor" opacity="0.12" />
      {/* 4 engine nodes in a grid connected to center */}
      <circle cx="10" cy="10" r="3" fill="currentColor" />
      <circle cx="30" cy="10" r="3" fill="currentColor" opacity="0.6" />
      <circle cx="10" cy="30" r="3" fill="currentColor" opacity="0.6" />
      <circle cx="30" cy="30" r="3" fill="currentColor" opacity="0.6" />
      <circle cx="20" cy="20" r="4" fill="currentColor" />
      <line x1="13" y1="11" x2="17" y2="17" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      <line x1="27" y1="11" x2="23" y2="17" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
      <line x1="13" y1="29" x2="17" y2="23" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
      <line x1="27" y1="29" x2="23" y2="23" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
    </svg>
  );
}

function IconScore() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" fill="currentColor" opacity="0.12" />
      {/* Gauge arc */}
      <path d="M8 28 A13 13 0 1 1 32 28" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.3" fill="none" />
      <path d="M8 28 A13 13 0 0 1 26 11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Needle */}
      <line x1="20" y1="28" x2="26" y2="13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="20" cy="28" r="2.5" fill="currentColor" />
    </svg>
  );
}

function IconPlaybook() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" fill="currentColor" opacity="0.12" />
      {/* Checklist lines */}
      <rect x="8" y="10" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <line x1="16" y1="12.5" x2="32" y2="12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="8" y="19" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <polyline points="9.2,21.5 10.8,23 12.8,20" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="16" y1="21.5" x2="32" y2="21.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <rect x="8" y="28" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
      <line x1="16" y1="30.5" x2="26" y2="30.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
    </svg>
  );
}

function IconReddit() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
      <rect width="40" height="40" fill="currentColor" opacity="0.12" />
      <circle cx="20" cy="22" r="10" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="15.5" cy="22" r="1.8" fill="currentColor" />
      <circle cx="24.5" cy="22" r="1.8" fill="currentColor" />
      <path d="M15 26 Q20 29.5 25 26" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <line x1="20" y1="12" x2="20" y2="7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
      <circle cx="20" cy="6" r="2" stroke="currentColor" strokeWidth="1.4" opacity="0.7" />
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
  disabled?: boolean;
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
  disabled = false,
}: FeatureCardProps) {
  const tagEl = (
    <span className="font-ibm-mono text-[11px] tracking-[2px]" style={{ color: tagColor }}>
      {tag}
    </span>
  );
  return (
    <div
      className={`group flex flex-col gap-5 p-8 md:p-[32px] border w-full md:h-[320px] bg-[var(--feature-bg)] transition-colors duration-200 ${
        disabled ? "opacity-70" : "hover:bg-[var(--accent)]"
      }`}
      style={{ "--feature-bg": bgColor, borderColor } as CSSProperties}
    >
      <div className="shrink-0 text-[var(--accent)] group-hover:text-[var(--accent-foreground)] transition-colors duration-200">
        {icon}
      </div>
      <h3 className="font-grotesk text-[18px] font-bold text-[var(--foreground)] group-hover:text-[var(--accent-foreground)] tracking-[1px] leading-[1.2] whitespace-pre-line transition-colors duration-200">
        {title}
      </h3>
      <p className="font-ibm-mono text-[12px] text-[var(--foreground)]/80 group-hover:text-[var(--accent-foreground)]/90 tracking-[1px] leading-[1.6] transition-colors duration-200">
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 w-full gap-[2px]">
        <FeatureCard
          icon={<IconTrack />}
          title="Multi-Engine Tracking"
          description="See exactly where your brand appears in ChatGPT, Perplexity, Gemini, and Claude responses — with rank, score, and mention context per engine."
          tag="Run a Scan →"
          tagColor="var(--muted-foreground)"
          borderColor="var(--muted-foreground)"
          tagHref="/dashboard"
        />
        <FeatureCard
          icon={<IconScore />}
          title="AI Visibility Score™"
          description="Your brand's overall presence in AI answers, aggregated across all engines. Track it weekly, compare to competitors, and watch it climb."
          tag="View Dashboard →"
          tagColor="var(--muted-foreground)"
          bgColor="var(--card)"
          borderColor="var(--muted-foreground)"
          tagHref="/dashboard"
        />
        <FeatureCard
          icon={<IconPlaybook />}
          title="GEO Recommendations"
          description="Per-engine root-cause analysis explains why you're missing — and gives you a prioritised fix list with effort and impact estimates."
          tag="Get Your Playbook →"
          tagColor="var(--muted-foreground)"
          borderColor="var(--muted-foreground)"
          tagHref="/dashboard"
        />
        <FeatureCard
          icon={<IconReddit />}
          title="Reddit Marketing"
          description="Find and join the Reddit conversations your buyers are already having — surfaced threads, suggested replies, and community fit scoring."
          tag="Explore →"
          tagColor="var(--muted-foreground)"
          bgColor="var(--card)"
          borderColor="var(--muted-foreground)"
          tagHref="/dashboard/reddit-marketing"
        />
      </div>
    </section>
  );
}
