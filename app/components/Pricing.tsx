"use client";

import { useState } from "react";

interface PricingCardProps {
  tier: string;
  tierColor?: string;
  name: string;
  nameColor?: string;
  price: string;
  priceColor?: string;
  priceSuffix?: string;
  blurb?: string;
  btnLabel: string;
  btnLabelColor?: string;
  bgColor?: string;
  featured?: boolean;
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
  priceColor = "var(--accent)",
  priceSuffix = "/MO",
  blurb,
  btnLabel,
  btnLabelColor = "var(--foreground)",
  bgColor = "var(--card)",
  featured = false,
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
      className={`flex flex-col p-8 w-full lb-card ${featured ? "lb-featured" : ""}`}
      style={{ backgroundColor: bgColor }}
    >
      <div
        className="flex items-center justify-center h-[26px] px-[12px] w-fit lb-pill"
        style={{ backgroundColor: tierBg, border: `1px solid ${tierBorderColor}` }}
      >
        <span className="text-[11px] font-bold tracking-[1px]" style={{ color: tierColor }}>
          {tier}
        </span>
      </div>

      <span className="mt-5 text-[20px] font-medium leading-tight min-h-[50px] flex items-center" style={{ color: nameColor }}>
        {name}
      </span>

      <div className="flex items-baseline gap-1 mt-2">
        <span className="text-[48px] font-medium tracking-[-1.5px] leading-none tabular-nums" style={{ color: priceColor }}>
          {price}
        </span>
        {priceSuffix && <span className="text-[13px] text-muted-foreground">{priceSuffix}</span>}
      </div>

      <p className="mt-3 text-[13px] leading-snug text-muted-foreground min-h-[36px]">{blurb}</p>

      <button
        type="button"
        onClick={onClick}
        disabled={loading || disabled}
        className="flex items-center justify-center w-full h-[44px] mt-5 lb-pill hover:opacity-85 disabled:opacity-60 disabled:cursor-not-allowed"
        style={{ backgroundColor: btnBg, border: `1px solid ${btnBorderColor}` }}
      >
        <span className="text-[14px] font-bold" style={{ color: btnLabelColor }}>
          {loading ? "…" : btnLabel}
        </span>
      </button>

      {/* Feature list */}
      <ul className="flex flex-col gap-3 mt-6 pt-6 border-t border-[var(--border)]">
        {features.map((f) => (
          <li key={f.label} className="flex items-start gap-[10px]">
            <span
              className="text-[14px] leading-[20px] w-[14px] shrink-0 font-bold"
              style={{ color: f.included ? accentColor : "var(--muted-foreground)" }}
            >
              {f.included ? "✓" : "—"}
            </span>
            <span
              className="text-[15px] leading-[20px]"
              style={{ color: f.included ? "var(--foreground)" : "var(--muted-foreground)" }}
            >
              {f.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const FREE_FEATURES = [
  { label: "3 scans / month", included: true },
  { label: "All 5 AI engines", included: true },
  { label: "Citation tracking", included: true },
  { label: "GEO recommendations", included: true },
  { label: "Unlimited scans", included: false },
  { label: "API access", included: false },
];

// Starter and Pro unlock the same feature set today — the only code-enforced
// difference between paid plans is unlimited scans vs the free-tier quota.
const PAID_FEATURES = [
  { label: "Unlimited scans", included: true },
  { label: "All 5 AI engines", included: true },
  { label: "Citation URLs + gap domains", included: true },
  { label: "Why-missing diagnosis", included: true },
  { label: "GEO recommendations", included: true },
  { label: "Slack alerts + CSV export", included: true },
  { label: "API access", included: false },
];

const ENTERPRISE_FEATURES = [
  { label: "Everything in Pro", included: true },
  { label: "Dedicated support", included: true },
  { label: "Custom integrations", included: true },
  { label: "Team seats", included: true },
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
    <section id="pricing" className="flex flex-col w-full bg-[var(--background)] lb-frame gap-12 md:gap-[64px]">
      <div>
        <span className="text-[12px] font-bold text-accent tracking-[3px]">[09] // PRICING</span>
        <h2 className="mt-3 text-[34px] md:text-[48px] font-normal leading-[1.1] tracking-[-0.035em] text-foreground">
          Start free. <span className="text-accent">Upgrade when ready.</span>
        </h2>
      </div>

      {error && (
        <p className="font-ibm-mono text-[12px] text-red-400 tracking-[1px] text-center">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 w-full gap-[20px] items-stretch">
        <PricingCard
          tier="Free"
          name="GEO Essentials"
          price="$0"
          blurb="No credit card required."
          btnLabel="Start Free →"
          features={FREE_FEATURES}
          accentColor="var(--foreground)"
          onClick={() => {
            window.location.href = "/dashboard";
          }}
        />
        <PricingCard
          tier="Starter"
          name="Starter"
          price="$29"
          blurb="For individuals & small brands."
          btnLabel="Get Started →"
          features={PAID_FEATURES}
          accentColor="var(--foreground)"
          onClick={() => startCheckout("starter")}
          loading={loadingPlan === "starter"}
        />
        <PricingCard
          tier="Most popular"
          tierColor="var(--background)"
          tierBg="var(--accent)"
          tierBorderColor="var(--accent)"
          name="Pro"
          nameColor="var(--accent)"
          price="$49"
          priceColor="var(--accent)"
          blurb="For teams & agencies managing multiple brands."
          btnLabel="Get Started →"
          btnLabelColor="var(--background)"
          bgColor="var(--card)"
          featured
          btnBg="var(--accent)"
          btnBorderColor="transparent"
          features={PAID_FEATURES}
          accentColor="var(--accent)"
          onClick={() => startCheckout("pro")}
          loading={loadingPlan === "pro"}
        />
      </div>

      {/* Team plan, full width */}
      <div className="lb-card flex flex-col md:flex-row md:items-center gap-6 p-8 bg-[var(--card)]">
        <div className="flex-1">
          <span className="text-[11px] font-bold tracking-[1px] text-accent">Enterprise</span>
          <p className="mt-2 text-[20px] font-medium text-foreground">
            Team <span className="ml-2 text-accent">Custom</span>
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {ENTERPRISE_FEATURES.map((f) => (
              <li key={f.label} className="text-[15px] text-foreground">
                <span className="mr-2 font-bold text-accent">✓</span>
                {f.label}
              </li>
            ))}
          </ul>
        </div>
        <a
          href="mailto:sales@bestsearch.ai?subject=Enterprise%20plan"
          className="lb-pill flex items-center justify-center h-[44px] px-8 border border-[var(--accent)] text-[14px] font-bold text-accent hover:opacity-85"
        >
          Contact sales
        </a>
      </div>
    </section>
  );
}
