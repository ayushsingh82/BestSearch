"use client";

import { useState } from "react";
import SectionHeader from "./SectionHeader";

function TrendVisual() {
  return (
    <svg viewBox="0 0 220 100" className="w-full h-full" preserveAspectRatio="none">
      <line x1="0" y1="25" x2="220" y2="25" stroke="var(--border)" strokeWidth="1" />
      <line x1="0" y1="50" x2="220" y2="50" stroke="var(--border)" strokeWidth="1" />
      <line x1="0" y1="75" x2="220" y2="75" stroke="var(--border)" strokeWidth="1" />
      <path
        d="M0,85 L30,78 L60,70 L90,60 L120,48 L150,38 L180,22 L220,10"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M0,85 L30,78 L60,70 L90,60 L120,48 L150,38 L180,22 L220,10 L220,100 L0,100 Z"
        fill="var(--accent)"
        opacity="0.12"
      />
      <circle cx="220" cy="10" r="4" fill="var(--accent)" />
    </svg>
  );
}

function BarCompareVisual() {
  const bars = [
    { label: "PPLX", h: 55 },
    { label: "GPT", h: 82 },
    { label: "GEM", h: 40 },
    { label: "CLD", h: 65 },
  ];
  return (
    <svg viewBox="0 0 220 100" className="w-full h-full" preserveAspectRatio="none">
      <line x1="0" y1="95" x2="220" y2="95" stroke="var(--border)" strokeWidth="1" />
      {bars.map((b, i) => (
        <g key={b.label}>
          <rect
            x={20 + i * 50}
            y={95 - b.h}
            width="28"
            height={b.h}
            fill={i === 1 ? "var(--accent)" : "var(--accent)"}
            opacity={i === 1 ? 1 : 0.35}
          />
        </g>
      ))}
    </svg>
  );
}

function LeaderboardVisual() {
  const rows = [0.9, 0.7, 0.5, 0.3];
  return (
    <svg viewBox="0 0 220 100" className="w-full h-full" preserveAspectRatio="none">
      {rows.map((w, i) => (
        <g key={i}>
          <rect x="0" y={i * 25 + 4} width="220" height="16" fill="var(--border)" opacity="0.3" />
          <rect x="0" y={i * 25 + 4} width={220 * w} height="16" fill="var(--accent)" opacity={i === 0 ? 1 : 0.5} />
        </g>
      ))}
    </svg>
  );
}

function RadialVisual() {
  const segments = [
    { color: "var(--accent)", dash: 90, offset: 0 },
    { color: "var(--foreground)", dash: 60, offset: 90 },
    { color: "var(--muted-foreground)", dash: 50, offset: 150 },
    { color: "var(--border)", dash: 51.68, offset: 200 },
  ];
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 100 100" className="w-[100px] h-[100px] mx-auto">
      <circle cx="50" cy="50" r={r} fill="none" stroke="var(--border)" strokeWidth="12" opacity="0.25" />
      {segments.map((s, i) => (
        <circle
          key={i}
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={s.color}
          strokeWidth="12"
          strokeDasharray={`${(s.dash / 100) * c} ${c}`}
          strokeDashoffset={-((s.offset / 100) * c)}
          transform="rotate(-90 50 50)"
        />
      ))}
    </svg>
  );
}

const slides = [
  {
    tag: "[GEO WIN]",
    tagBg: "var(--accent)",
    tagColor: "var(--background)",
    idx: "01 / 04",
    idxColor: "var(--foreground)",
    title: "B2B SAAS\nVISIBILITY LIFT",
    by: "BESTSEARCH // +41% AI SHARE OF VOICE IN 30 DAYS",
    border: "var(--border)",
    bg: "var(--secondary)",
    tagBorder: "",
    Visual: TrendVisual,
  },
  {
    tag: "[ECOMMERCE]",
    tagBg: "var(--card)",
    tagColor: "var(--accent)",
    idx: "02 / 04",
    idxColor: "var(--accent)",
    title: "DTC FOOTWEAR\nAI DISCOVERY WALL",
    by: "PERPLEXITY + CHATGPT // 5.2X MORE AI REFERRAL TRAFFIC",
    border: "var(--accent)",
    bg: "var(--card)",
    tagBorder: "var(--accent)",
    Visual: BarCompareVisual,
  },
  {
    tag: "[AGENCY PLAYBOOK]",
    tagBg: "var(--secondary)",
    tagColor: "var(--accent)",
    idx: "03 / 04",
    idxColor: "var(--foreground)",
    title: "GEO SERVICE\nLINE AT SCALE",
    by: "SEO AGENCY // 27 CLIENTS MONITORED IN ONE DASHBOARD",
    border: "var(--border)",
    bg: "var(--background)",
    tagBorder: "var(--accent)",
    Visual: LeaderboardVisual,
  },
  {
    tag: "[ENTERPRISE]",
    tagBg: "var(--accent)",
    tagColor: "var(--background)",
    idx: "04 / 04",
    idxColor: "var(--foreground)",
    title: "GLOBAL BRAND\nAI INFLUENCE MAP",
    by: "CMO VIEW // EXECUTIVE GEO DASHBOARD ACROSS 4 ENGINES",
    border: "var(--border)",
    bg: "var(--secondary)",
    tagBorder: "",
    Visual: RadialVisual,
  },
];

export default function Showcase() {
  const [active, setActive] = useState(1);

  const prev = () => setActive((p) => Math.max(0, p - 1));
  const next = () => setActive((p) => Math.min(slides.length - 1, p + 1));

  const slide = slides[active];

  return (
      <section id="showcase" className="flex flex-col w-full bg-[var(--card)] pt-16 md:pt-[100px] pb-0 gap-8 md:gap-[48px]">
      {/* Header */}
      <div className="flex items-end justify-between px-6 md:px-[120px]">
        <SectionHeader
          label="[07] // GEO IN THE WILD"
          title={"REAL AI\nVISIBILITY WINS."}
          titleWidth="w-full max-w-[600px]"
        />
        <div className="flex items-center gap-[8px] shrink-0">
          <button
            onClick={prev}
            className="flex items-center justify-center w-[48px] h-[48px] bg-[var(--secondary)] border-2 border-[var(--border)] hover:border-[var(--muted-foreground)] transition-colors"
          >
            <span className="font-grotesk text-[18px] font-bold text-foreground">&lt;</span>
          </button>
          <button
            onClick={next}
            className="flex items-center justify-center w-[48px] h-[48px] bg-[var(--accent)] hover:opacity-90 transition-colors"
          >
            <span className="font-grotesk text-[18px] font-bold text-[var(--background)]">&gt;</span>
          </button>
        </div>
      </div>

      {/* Mobile: single card */}
      <div className="md:hidden px-6">
        <div
          className="flex flex-col gap-5 p-6 border-2 w-full"
          style={{ backgroundColor: slide.bg, borderColor: slide.border }}
        >
          <div className="flex items-center justify-center h-[160px] p-6 bg-[var(--secondary)] border border-[var(--border)]">
            <slide.Visual />
          </div>
          <div className="flex items-center justify-between w-full">
            <div
              className="flex items-center justify-center h-[24px] px-[10px] border"
              style={{ backgroundColor: slide.tagBg, borderColor: slide.tagBorder || "transparent" }}
            >
              <span className="font-ibm-mono text-[9px] font-bold tracking-[1px]" style={{ color: slide.tagColor }}>
                {slide.tag}
              </span>
            </div>
            <span className="font-ibm-mono text-[11px] tracking-[2px]" style={{ color: slide.idxColor }}>
              {slide.idx}
            </span>
          </div>
          <h3 className="font-grotesk text-[20px] font-bold text-foreground tracking-[1px] leading-[1.2] whitespace-pre-line">
            {slide.title}
          </h3>
          <p className="font-ibm-mono text-[11px] text-muted-foreground tracking-[1px]">{slide.by}</p>
        </div>
      </div>

      {/* Desktop: carousel track */}
      <div className="hidden md:overflow-hidden h-[416px] md:block px-[120px]">
        <div
          className="flex gap-[2px] transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(calc(-${active} * (560px + 2px)))` }}
        >
        {slides.map((s, i) => (
          <div
            key={i}
            className="flex flex-col gap-[24px] p-[40px] h-[412px] w-[560px] shrink-0 border-2"
            style={{ backgroundColor: s.bg, borderColor: s.border }}
          >
            <div className="flex items-center justify-center h-[200px] p-8 bg-[var(--secondary)] border border-[var(--border)]">
              <s.Visual />
            </div>
            <div className="flex items-center justify-between w-full">
              <div
                className="flex items-center justify-center h-[24px] px-[10px] border"
                style={{ backgroundColor: s.tagBg, borderColor: s.tagBorder || "transparent" }}
              >
                <span className="font-ibm-mono text-[9px] font-bold tracking-[1px]" style={{ color: s.tagColor }}>
                  {s.tag}
                </span>
              </div>
              <span className="font-ibm-mono text-[11px] tracking-[2px]" style={{ color: s.idxColor }}>
                {s.idx}
              </span>
            </div>
            <h3 className="font-grotesk text-[20px] font-bold text-foreground tracking-[1px] leading-[1.2] whitespace-pre-line">
              {s.title}
            </h3>
            <p className="font-ibm-mono text-[11px] text-muted-foreground tracking-[1px]">{s.by}</p>
          </div>
        ))}
        </div>
      </div>

      {/* Dots */}
      <div className="flex items-center gap-[8px] px-6 md:px-[120px]">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className="h-[4px] transition-all"
            style={{ width: i === active ? 32 : 8, backgroundColor: i === active ? "var(--accent)" : "var(--border)" }}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-6 md:px-[120px] pb-16 md:pb-[100px]">
        <span className="font-ibm-mono text-[11px] text-muted-foreground tracking-[2px]">
          SHOWING 0{active + 1} OF 04 PROJECTS
        </span>
        <span className="font-ibm-mono text-[11px] text-[var(--accent)] tracking-[2px] cursor-pointer hover:underline">
          VIEW ALL &gt;
        </span>
      </div>
    </section>
  );
}
