import type { CSSProperties } from "react";
import SectionHeader from "./SectionHeader";

interface StepCardProps {
  number: string;
  title: string;
  description: string;
  bgColor?: string;
  borderColor?: string;
  borderWidth?: number;
}

function StepCard({
  number,
  title,
  description,
  bgColor = "var(--background)",
  borderColor = "#2D2D2D",
  borderWidth = 1,
}: StepCardProps) {
  return (
    <div
      className="flex flex-col gap-4 p-8 md:p-[40px] border w-full md:flex-1 min-w-0 overflow-hidden min-h-[260px] bg-[var(--step-bg)] hover:bg-[var(--accent)] transition-colors duration-200"
      style={{ "--step-bg": bgColor, borderColor, borderWidth } as CSSProperties}
    >
      <span className="font-grotesk text-[48px] font-bold text-[var(--accent)] tracking-[-2px] shrink-0">
        {number}
      </span>
      <h3 className="font-grotesk text-[20px] font-bold text-light tracking-[1px] leading-[1.2] whitespace-pre-line break-words min-h-0">
        {title}
      </h3>
      <p className="font-ibm-mono text-[11px] text-light-muted tracking-[1px] leading-[1.5] break-words overflow-hidden min-h-0">
        {description}
      </p>
    </div>
  );
}

export default function HowItWorks() {
  return (
    <section className="flex flex-col w-full bg-[#0D0D0D] py-16 px-6 md:py-[100px] md:px-[120px] gap-12 md:gap-[64px]">
      <SectionHeader
        label="[02] // WHY BESTSEARCH"
        title={"WHY BESTSEARCH\nDOMINATES GEO."}
      />

      <div className="flex flex-col md:flex-row w-full gap-[2px] flex-wrap">
        <StepCard
          number="01"
          title={"Multi-Engine\nCoverage"}
          description="ChatGPT, Perplexity, Gemini, Claude, Copilot – all in one dashboard."
        />
        <StepCard
          number="02"
          title={"5M+ Prompt\nLibrary"}
          description="Industry-specific queries powering enterprise-grade visibility testing."
          bgColor="#111111"
          borderColor="var(--accent)"
          borderWidth={1}
        />
        <StepCard
          number="03"
          title={"Citation Authority\nTracking"}
          description="Know which sources AI trusts most. Optimize your domain signals."
        />
        <StepCard
          number="04"
          title={"AI Traffic\nBlueprint"}
          description="GA4 integration + crawler logs = precise AI-driven revenue attribution."
        />
        <StepCard
          number="05"
          title={"Competitor\nBattlemap"}
          description="See rivals' AI rankings change in real-time. Steal their playbook."
        />
      </div>
    </section>
  );
}
