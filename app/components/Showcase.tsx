import type { ReactNode } from "react";
import SectionHeader from "./SectionHeader";

/* ── Small dashboard panels, in the same style as the product ── */
function Panel({ caption, value, note, children }: { caption: string; value: string; note: string; children: ReactNode }) {
  return (
    <div className="flex flex-col w-full h-full bg-[var(--card)] border border-[var(--border)] text-left">
      <div className="flex items-center justify-between gap-2 px-4 h-10 border-b border-[var(--border)]">
        <span className="text-[11px] uppercase text-muted-foreground truncate">{caption}</span>
      </div>
      <div className="flex items-baseline gap-2 px-4 pt-3">
        <span className="text-[32px] font-bold leading-none tabular-nums text-foreground">{value}</span>
        <span className="text-[11px] uppercase text-muted-foreground">{note}</span>
      </div>
      <div className="flex-1 min-h-0 px-4 pt-3 pb-3 flex flex-col justify-end">{children}</div>
    </div>
  );
}

function TrendVisual() {
  const line = "M0,56 L40,49 L80,43 L120,35 L160,26 L200,17 L240,9 L280,3";
  return (
    <Panel caption="Visibility score over time" value="73" note="today">
      <div className="relative flex-1 min-h-0">
        <div className="absolute inset-0 flex flex-col justify-between">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="block border-t border-[var(--border)]" />
          ))}
        </div>
        <svg viewBox="0 0 280 60" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
          <path d={`${line} L280,60 L0,60 Z`} fill="var(--accent)" opacity="0.08" />
          <path d={line} fill="none" stroke="var(--accent)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="flex justify-between mt-2 text-[10px] text-muted-foreground">
        {["WK1", "WK2", "WK3", "WK4", "WK5", "WK6"].map((w) => (
          <span key={w}>{w}</span>
        ))}
      </div>
    </Panel>
  );
}

function BarCompareVisual() {
  const bars = [
    { label: "PPLX", val: 41 },
    { label: "GPT", val: 89 },
    { label: "GEM", val: 22 },
    { label: "CLD", val: 55 },
  ];
  return (
    <Panel caption="Your score by engine" value="89" note="best: ChatGPT">
      <div className="flex-1 min-h-0 flex items-stretch gap-4">
        {bars.map((b) => (
          <div key={b.label} className="flex-1 flex flex-col items-center gap-1">
            <div className="flex-1 w-full flex flex-col justify-end items-center gap-1 border-b border-[var(--border)]">
              <span className="text-[11px] font-bold tabular-nums text-foreground">{b.val}</span>
              <span className={`block w-full max-w-[36px] bg-accent ${b.val === 89 ? "" : "opacity-30"}`} style={{ height: `${b.val * 0.75}%` }} />
            </div>
            <span className="text-[10px] text-muted-foreground">{b.label}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function LeaderboardVisual() {
  const rows = [
    { name: "Brand A", val: 94 },
    { name: "Brand B", val: 78 },
    { name: "Brand C", val: 61 },
    { name: "Brand D", val: 43 },
  ];
  return (
    <Panel caption="Competitor leaderboard" value="#1" note="who AI recommends">
      {rows.map((r, i) => (
        <div key={r.name} className="flex items-center gap-3 py-[7px] border-t border-[var(--border)] text-[12px] text-foreground">
          <span className="w-[56px] shrink-0">{r.name}</span>
          <span className="flex-1 h-[6px] bg-[var(--secondary)]">
            <span className={`block h-full bg-accent ${i ? "opacity-50" : ""}`} style={{ width: `${r.val}%` }} />
          </span>
          <span className="w-6 text-right font-bold tabular-nums">{r.val}</span>
        </div>
      ))}
    </Panel>
  );
}

function RadialVisual() {
  const segments = [
    { label: "Perplexity", share: 34 },
    { label: "GPT", share: 28 },
    { label: "Gemini", share: 22 },
    { label: "Claude", share: 16 },
  ];
  return (
    <Panel caption="Share of mentions by engine" value="4" note="engines">
      {/* One bar split by engine, then the legend as a table */}
      <div className="flex w-full h-[14px] gap-[2px] mb-2">
        {segments.map((s, i) => (
          <span key={s.label} className="block h-full bg-accent" style={{ width: `${s.share}%`, opacity: 1 - i * 0.22 }} />
        ))}
      </div>
      {segments.map((s, i) => (
        <div key={s.label} className="flex items-center gap-2 py-[5px] border-t border-[var(--border)] text-[12px] text-foreground">
          <span className="w-2 h-2 bg-accent" style={{ opacity: 1 - i * 0.22 }} />
          <span className="flex-1">{s.label}</span>
          <span className="font-bold tabular-nums">{s.share}%</span>
        </div>
      ))}
    </Panel>
  );
}

const slides = [
  {
    tag: "[TREND]",
    tagBg: "var(--card)",
    tagColor: "var(--muted-foreground)",
    idx: "01 / 04",
    idxColor: "var(--muted-foreground)",
    title: "KNOW IF YOU\nARE CLIMBING",
    by: "Every scan is saved, so you can see your visibility move over time.",
    border: "var(--border)",
    bg: "var(--card)",
    tagBorder: "var(--border)",
    Visual: TrendVisual,
  },
  {
    tag: "[ENGINES]",
    tagBg: "var(--card)",
    tagColor: "var(--muted-foreground)",
    idx: "02 / 04",
    idxColor: "var(--muted-foreground)",
    title: "FIND YOUR\nWEAKEST ENGINE",
    by: "Compare your score across AI engines and fix the one that skips you.",
    border: "var(--border)",
    bg: "var(--card)",
    tagBorder: "var(--border)",
    Visual: BarCompareVisual,
  },
  {
    tag: "[COMPETITORS]",
    tagBg: "var(--card)",
    tagColor: "var(--muted-foreground)",
    idx: "03 / 04",
    idxColor: "var(--muted-foreground)",
    title: "SEE WHO AI\nPICKS INSTEAD",
    by: "A ranked list of the brands AI recommends for your query.",
    border: "var(--border)",
    bg: "var(--card)",
    tagBorder: "var(--border)",
    Visual: LeaderboardVisual,
  },
  {
    tag: "[SHARE]",
    tagBg: "var(--card)",
    tagColor: "var(--muted-foreground)",
    idx: "04 / 04",
    idxColor: "var(--muted-foreground)",
    title: "SPOT WHERE\nYOU ARE HEARD",
    by: "See how mentions split between engines, and where to push next.",
    border: "var(--border)",
    bg: "var(--card)",
    tagBorder: "var(--border)",
    Visual: RadialVisual,
  },
];

export default function Showcase() {
  return (
      <section id="showcase" className="flex flex-col w-full bg-[var(--card)] lb-frame gap-8 md:gap-[48px]">
      {/* Header */}
      <div>
        <SectionHeader
          label="[07] // INSIDE THE PRODUCT"
          title={"SEE EXACTLY\nWHERE YOU STAND."}
          titleWidth="w-full max-w-[600px]"
        />
      </div>

      {/* 2x2 grid — no scroll/carousel interaction, everything visible at once */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
        {slides.map((s, i) => (
          <div
            key={i}
            className="flex flex-col gap-[24px] p-6 md:p-[40px] w-full lb-card"
            style={{ backgroundColor: s.bg }}
          >
            <div className="h-[250px] md:h-[270px] w-full">
              <s.Visual />
            </div>
            <div className="flex flex-col gap-[8px]">
              <div className="flex items-center justify-between w-full">
                <div
                  className="flex items-center justify-center h-[24px] px-[10px] border lb-pill"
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
          </div>
        ))}
      </div>
    </section>
  );
}
