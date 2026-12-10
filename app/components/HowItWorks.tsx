import type { CSSProperties } from "react";
import SectionHeader from "./SectionHeader";

interface StepCardProps {
  number: string;
  title: string;
  description: string;
  bgColor?: string;
  featured?: boolean;
}

function StepCard({
  number,
  title,
  description,
  bgColor = "var(--background)",
  featured = false,
}: StepCardProps) {
  return (
    <div
      className={`group flex flex-col gap-4 p-8 md:p-[40px] lb-card ${featured ? "lb-featured" : ""} w-full min-w-0 overflow-hidden min-h-[260px] bg-[var(--step-bg)] hover:bg-[var(--accent)] transition-colors duration-200`}
      style={{ "--step-bg": bgColor } as CSSProperties}
    >
      <span className="font-grotesk text-[48px] font-bold text-[var(--accent)] group-hover:text-[var(--accent-foreground)] tracking-[-2px] shrink-0 transition-colors duration-200">
        {number}
      </span>
      <h3 className="font-grotesk text-[24px] font-bold text-foreground group-hover:text-[var(--accent-foreground)] tracking-[1px] leading-[1.2] break-words min-h-0 transition-colors duration-200">
        {title}
      </h3>
      <p className="text-[15px] text-muted-foreground group-hover:text-[var(--accent-foreground)]/90 leading-[1.7] break-words overflow-hidden min-h-0 transition-colors duration-200">
        {description}
      </p>
    </div>
  );
}

export default function HowItWorks() {
  return (
    <section className="flex flex-col w-full bg-[var(--card)] lb-frame gap-12 md:gap-[64px]">
      <SectionHeader
        label="[02] // HOW IT WORKS"
        title={"FROM QUERY\nTO PLAYBOOK."}
        subtitle="FIVE STEPS FROM &quot;WHERE DO I RANK?&quot; TO &quot;HERE'S EXACTLY WHAT TO FIX.&quot;"
      />

      <div className="grid grid-cols-1 md:grid-cols-6 w-full gap-6 [&>*]:md:col-span-3 [&>*]:lg:col-span-2 [&>*:nth-child(n+4)]:lg:col-span-3 [&>*:last-child]:md:col-span-6 [&>*:last-child]:lg:col-span-3">
        <StepCard
          number="01"
          title={"Enter Any\nQuery"}
          description="Type a category query — 'best CRM for startups', 'coffee shops NYC'. BestSearch expands it into 15 intent variations automatically."
        />
        <StepCard
          number="02"
          title={"We Scan\n5 AI Engines"}
          description="Every variation runs across Perplexity, ChatGPT (chat + search), Gemini, and Claude — five engines per scan. We extract every brand mentioned in every response."
          bgColor="var(--secondary)"
          featured
        />
        <StepCard
          number="03"
          title={"See Who\nRanks & Why"}
          description="Global and per-engine leaderboards show exactly who ranks, with citation intelligence explaining which domains AI trusts most."
        />
        <StepCard
          number="04"
          title={"Diagnose\nYour Gaps"}
          description="If you're missing from results, we give a per-engine root-cause analysis — knowledge cutoff, entity disambiguation, authority gap, and more."
        />
        <StepCard
          number="05"
          title={"Execute the\nPlaybook"}
          description="Prioritised recommendations with effort and impact estimates. Mark actions done and track your score improve scan by scan."
        />
      </div>
    </section>
  );
}
