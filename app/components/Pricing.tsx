"use client";

import { useState } from "react";
import SectionHeader from "./SectionHeader";

interface PricingCardProps {
  tier: string;
  tierColor?: string;
  name: string;
  nameColor?: string;
  price: string;
  priceColor?: string;
  btnLabel: string;
  btnLabelColor?: string;
  bgColor?: string;
  borderColor?: string;
  borderWidth?: number;
  btnBg?: string;
  btnBorderColor?: string;
  tierBg?: string;
  tierBorderColor?: string;
  features: { label: string; included: boolean }[];
  accentColor?: string;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
}

function PricingCard({
  tier,
  tierColor = "var(--muted-foreground)",
  name,
  nameColor = "var(--foreground)",
  price,
  priceColor = "var(--foreground)",
  btnLabel,
  btnLabelColor = "var(--muted-foreground)",
  bgColor = "var(--card)",
  borderColor = "var(--border)",
  borderWidth = 1,
  btnBg = "var(--secondary)",
  btnBorderColor = "var(--border)",
  tierBg = "var(--secondary)",
  tierBorderColor = "var(--border)",
  features,
  accentColor = "var(--muted-foreground)",
  onClick,
  loading,
  disabled,
}: PricingCardProps) {
  return (
    <div
      className="flex flex-col gap-8 p-8 md:p-[40px] w-full md:flex-1"
      style={{ backgroundColor: bgColor, border: `${borderWidth}px solid ${borderColor}` }}
    >
      <div
        className="flex items-center justify-center h-[28px] px-[12px] w-fit"
        style={{ backgroundColor: tierBg, border: `1px solid ${tierBorderColor}` }}
      >
        <span className="font-ibm-mono text-[11px] tracking-[2px]" style={{ color: tierColor }}>
          {tier}
        </span>
      </div>
      <span className="font-grotesk text-[28px] font-bold tracking-[1px]" style={{ color: nameColor }}>
        {name}
      </span>
      <div className="flex items-end gap-[4px]">
        <span className="font-grotesk text-[48px] font-bold tracking-[-2px] leading-none" style={{ color: priceColor }}>
          {price}
        </span>
        <span className="font-ibm-mono text-[13px] text-[var(--foreground)]/70 tracking-[1px] mb-[6px]">/MO</span>
      </div>

      {/* Feature list */}
      <div className="flex flex-col gap-[10px]" style={{ borderTop: `1px solid ${borderColor === "#0F0F0F" ? "#2D2D2D" : borderColor}` }}>
        <div className="pt-6 flex flex-col gap-[10px]">
          {features.map((f, i) => (
            <div key={i} className="flex items-center gap-3">
              <span
                className="font-ibm-mono text-[14px] leading-none shrink-0"
                style={{ color: f.included ? accentColor : "var(--foreground)" }}
              >
                {f.included ? "+" : "—"}
              </span>
              <span
                className="font-ibm-mono text-[11px] tracking-[1px]"
                style={{ color: f.included ? "var(--foreground)" : "rgba(245,245,240,0.6)" }}
              >
                {f.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onClick}
        disabled={loading || disabled}
        className="flex items-center justify-center w-full h-[48px] mt-auto disabled:opacity-60 disabled:cursor-not-allowed"
        style={{ backgroundColor: btnBg, border: `2px solid ${btnBorderColor}` }}
      >
        <span className="font-ibm-mono text-[12px] tracking-[2px]" style={{ color: btnLabelColor }}>
          {loading ? "…" : btnLabel}
        </span>
      </button>
    </div>
  );
}

const BUILDER_FEATURES = [
  { label: "MULTI-ENGINE COVERAGE", included: true },
  { label: "5M+ PROMPT LIBRARY", included: true },
  { label: "AI VISIBILITY SCORE", included: true },
  { label: "CITATION TRACKING", included: true },
  { label: "CRAWLER DETECTION", included: false },
  { label: "COMPETITOR BATTLEMAP", included: false },
  { label: "GA4 INTEGRATION", included: false },
  { label: "API ACCESS", included: false },
];

const ARCHITECT_FEATURES = [
  { label: "ALL 5 AI ENGINES", included: true },
  { label: "5M+ PROMPT LIBRARY", included: true },
  { label: "AI VISIBILITY SCORE™", included: true },
  { label: "TRAFFIC IMPACT ANALYTICS", included: true },
  { label: "CITATION AUTHORITY TRACKING", included: true },
  { label: "COMPETITOR BATTLEMAP", included: true },
  { label: "GA4 + CRAWLER LOGS", included: false },
  { label: "API ACCESS", included: false },
];

const SYSTEM_FEATURES = [
  { label: "UNLIMITED ENGINES", included: true },
  { label: "DEDICATED SUPPORT", included: true },
  { label: "FULL ANALYTICS SUITE", included: true },
  { label: "CUSTOM INTEGRATIONS", included: true },
  { label: "TEAM SEATS", included: true },
  { label: "PRIORITY RENDERING", included: true },
  { label: "API ACCESS", included: true },
  { label: "SLA", included: true },
];

export default function Pricing() {
  const [loadingPlan, setLoadingPlan] = useState<"starter" | "pro" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCheckout = async (plan: "starter" | "pro") => {
    setError(null);
    setLoadingPlan(plan);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (res.status === 401) {
        window.location.href = "/login?next=/dashboard";
        return;
      }
      if (!res.ok || !data.url) {
        setError(data.error ?? "Checkout failed");
        return;
      }
      window.location.href = data.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed");
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <section id="pricing" className="flex flex-col w-full bg-[#080808] py-16 px-6 md:py-[100px] md:px-[120px] gap-12 md:gap-[64px]">
      <SectionHeader
        label="[09] // PRICING"
        title={"FROM €89/MONTH.\n7-DAY FREE TRIAL."}
      />

      {error && (
        <p className="font-ibm-mono text-[12px] text-red-400 tracking-[1px] text-center">
          {error}
        </p>
      )}

      <div className="flex flex-col md:flex-row w-full gap-[2px]">
        <PricingCard
          tier="STARTER"
          name="GEO ESSENTIALS"
          price="€89"
          btnLabel="Get Started →"
          features={BUILDER_FEATURES}
          accentColor="var(--foreground)"
          onClick={() => startCheckout("starter")}
          loading={loadingPlan === "starter"}
        />
        <PricingCard
          tier="MOST POPULAR"
          tierColor="var(--background)"
          tierBg="var(--accent)"
          tierBorderColor="var(--accent)"
          name="PRO"
          nameColor="var(--accent)"
          price="€89"
          priceColor="var(--accent)"
          btnLabel="Get Started →"
          btnLabelColor="var(--background)"
          bgColor="#111111"
          borderColor="var(--accent)"
          borderWidth={2}
          btnBg="var(--accent)"
          btnBorderColor="transparent"
          features={ARCHITECT_FEATURES}
          accentColor="var(--accent)"
          onClick={() => startCheckout("pro")}
          loading={loadingPlan === "pro"}
        />
        <PricingCard
          tier="ENTERPRISE"
          tierColor="var(--accent)"
          tierBorderColor="var(--accent)"
          name="TEAM"
          price="Custom"
          btnLabel="CONTACT SALES"
          btnLabelColor="var(--accent)"
          btnBorderColor="var(--accent)"
          features={SYSTEM_FEATURES}
          accentColor="var(--accent)"
          onClick={() => {
            window.location.href = "mailto:sales@bestsearch.ai?subject=Enterprise%20plan";
          }}
        />
      </div>
    </section>
  );
}
