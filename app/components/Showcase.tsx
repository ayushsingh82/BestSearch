import SectionHeader from "./SectionHeader";

/* ── Shared dashboard-screenshot chrome: dark panel, window dots, caption ── */
function PanelChrome({ caption }: { caption: string }) {
  return (
    <>
      <rect width="280" height="160" fill="var(--mock-bg)" />
      <rect width="280" height="22" fill="var(--mock-chrome-bg)" />
      <line x1="0" y1="22" x2="280" y2="22" stroke="var(--mock-chrome-border)" strokeWidth="1" />
      <circle cx="12" cy="11" r="3" fill="#FF5F57" />
      <circle cx="22" cy="11" r="3" fill="#FEBC2E" />
      <circle cx="32" cy="11" r="3" fill="#28C840" />
      <text x="46" y="15" fontFamily="monospace" fontSize="7" fill="var(--mock-text-faint)" letterSpacing="1.5">
        {caption}
      </text>
    </>
  );
}

function TrendVisual() {
  return (
    <svg viewBox="0 0 280 160" className="w-full h-full">
      <PanelChrome caption="AI SHARE OF VOICE — 30 DAYS" />
      <text x="16" y="38" fontFamily="monospace" fontSize="15" fill="var(--accent)" fontWeight="600">+41%</text>
      <text x="16" y="50" fontFamily="monospace" fontSize="7" fill="var(--mock-text-whisper)" letterSpacing="1">VS. LAST MONTH</text>

      <g transform="translate(16,60)">
        <line x1="0" y1="20" x2="248" y2="20" stroke="var(--mock-border)" strokeWidth="1" />
        <line x1="0" y1="45" x2="248" y2="45" stroke="var(--mock-border)" strokeWidth="1" />
        <line x1="0" y1="70" x2="248" y2="70" stroke="var(--mock-border)" strokeWidth="1" />
        <path
          d="M0,66 L35,58 L70,50 L105,40 L140,30 L175,18 L212,8 L248,2"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M0,66 L35,58 L70,50 L105,40 L140,30 L175,18 L212,8 L248,2 L248,78 L0,78 Z"
          fill="var(--accent)"
          opacity="0.1"
        />
        <circle cx="248" cy="2" r="3" fill="var(--accent)" />
        {["WK1", "WK2", "WK3", "WK4", "WK5", "WK6"].map((wk, i) => (
          <text key={wk} x={i * 50} y="90" fontFamily="monospace" fontSize="6.5" fill="var(--mock-text-faintest)">
            {wk}
          </text>
        ))}
      </g>
    </svg>
  );
}

function BarCompareVisual() {
  const bars = [
    { label: "PPLX", val: 41, h: 32 },
    { label: "GPT", val: 89, h: 68 },
    { label: "GEM", val: 22, h: 18 },
    { label: "CLD", val: 55, h: 45 },
  ];
  const chartBottom = 138;
  return (
    <svg viewBox="0 0 280 160" className="w-full h-full">
      <PanelChrome caption="AI REFERRAL TRAFFIC BY ENGINE" />
      <text x="16" y="38" fontFamily="monospace" fontSize="15" fill="var(--accent)" fontWeight="600">5.2X</text>
      <text x="16" y="50" fontFamily="monospace" fontSize="7" fill="var(--mock-text-whisper)" letterSpacing="1">MORE REFERRAL TRAFFIC</text>

      <line x1="16" y1={chartBottom} x2="264" y2={chartBottom} stroke="var(--mock-chrome-border)" strokeWidth="1" />
      {bars.map((b, i) => {
        const x = 34 + i * 60;
        const isMax = b.val === Math.max(...bars.map((x2) => x2.val));
        return (
          <g key={b.label}>
            <rect
              x={x + 4}
              y={chartBottom - b.h}
              width="12"
              height={b.h}
              fill="var(--accent)"
              opacity={isMax ? 1 : 0.35}
            />
            <text x={x + 10} y={chartBottom - b.h - 6} textAnchor="middle" fontFamily="monospace" fontSize="7.5" fill={isMax ? "var(--accent)" : "var(--mock-text-faint)"} fontWeight="600">
              {b.val}
            </text>
            <text x={x + 10} y={chartBottom + 12} textAnchor="middle" fontFamily="monospace" fontSize="7" fill="var(--mock-text-faint)" letterSpacing="0.5">
              {b.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function LeaderboardVisual() {
  const rows = [
    { name: "Client A", w: 0.92, val: 94 },
    { name: "Client B", w: 0.74, val: 78 },
    { name: "Client C", w: 0.58, val: 61 },
    { name: "Client D", w: 0.4, val: 43 },
  ];
  return (
    <svg viewBox="0 0 280 160" className="w-full h-full">
      <PanelChrome caption="AGENCY DASHBOARD — 27 CLIENTS" />
      <text x="16" y="38" fontFamily="monospace" fontSize="15" fill="var(--accent)" fontWeight="600">27</text>
      <text x="16" y="50" fontFamily="monospace" fontSize="7" fill="var(--mock-text-whisper)" letterSpacing="1">CLIENTS MONITORED</text>

      <g transform="translate(16,60)">
        {rows.map((row, i) => {
          const y = i * 20;
          return (
            <g key={row.name}>
              <text x="0" y={y + 9} fontFamily="monospace" fontSize="7.5" fill="var(--mock-text-dim)">{row.name}</text>
              <rect x="66" y={y + 5.5} width="140" height="3" rx="1" fill="var(--mock-track-bg)" />
              <rect x="66" y={y + 5.5} width={140 * row.w} height="3" rx="1" fill="var(--accent)" opacity={i === 0 ? 1 : 0.5} />
              <text x="214" y={y + 9} fontFamily="monospace" fontSize="7.5" fill={i === 0 ? "var(--accent)" : "var(--mock-text-dim)"} fontWeight="600">
                {row.val}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function RadialVisual() {
  const segments = [
    { label: "PERPLEXITY", color: "var(--accent)", dash: 34, offset: 0 },
    { label: "GPT", color: "#4ADE80", dash: 28, offset: 34 },
    { label: "GEMINI", color: "#60A5FA", dash: 22, offset: 62 },
    { label: "CLAUDE", color: "#C084FC", dash: 16, offset: 84 },
  ];
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 280 160" className="w-full h-full">
      <PanelChrome caption="AI INFLUENCE MAP — ENGINE BREAKDOWN" />

      <g transform="translate(64,90)">
        <circle cx="0" cy="0" r={r} fill="none" stroke="var(--mock-border)" strokeWidth="5" />
        {segments.map((s) => (
          <circle
            key={s.label}
            cx="0"
            cy="0"
            r={r}
            fill="none"
            stroke={s.color}
            strokeWidth="5"
            strokeDasharray={`${(s.dash / 100) * c} ${c}`}
            strokeDashoffset={-((s.offset / 100) * c)}
            transform="rotate(-90 0 0)"
          />
        ))}
        <text x="0" y="-2" textAnchor="middle" fontFamily="monospace" fontSize="14" fill="var(--mock-text)" fontWeight="600">4</text>
        <text x="0" y="10" textAnchor="middle" fontFamily="monospace" fontSize="6" fill="var(--mock-text-faint)" letterSpacing="0.5">ENGINES</text>
      </g>

      <g transform="translate(146,58)">
        {segments.map((s, i) => (
          <g key={s.label} transform={`translate(0, ${i * 20})`}>
            <rect width="6" height="6" fill={s.color} />
            <text x="11" y="6" fontFamily="monospace" fontSize="7" fill="var(--mock-text-muted)" letterSpacing="0.5">
              {s.label}
            </text>
            <text x="112" y="6" textAnchor="end" fontFamily="monospace" fontSize="7" fill={s.color} fontWeight="600">
              {s.dash}%
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

const slides = [
  {
    tag: "[GEO WIN]",
    tagBg: "var(--card)",
    tagColor: "var(--muted-foreground)",
    idx: "01 / 04",
    idxColor: "var(--muted-foreground)",
    title: "B2B SAAS\nVISIBILITY LIFT",
    by: "BESTSEARCH // +41% AI SHARE OF VOICE IN 30 DAYS",
    border: "var(--border)",
    bg: "var(--card)",
    tagBorder: "var(--border)",
    Visual: TrendVisual,
  },
  {
    tag: "[ECOMMERCE]",
    tagBg: "var(--card)",
    tagColor: "var(--muted-foreground)",
    idx: "02 / 04",
    idxColor: "var(--muted-foreground)",
    title: "DTC FOOTWEAR\nAI DISCOVERY WALL",
    by: "PERPLEXITY + CHATGPT // 5.2X MORE AI REFERRAL TRAFFIC",
    border: "var(--border)",
    bg: "var(--card)",
    tagBorder: "var(--border)",
    Visual: BarCompareVisual,
  },
  {
    tag: "[AGENCY PLAYBOOK]",
    tagBg: "var(--card)",
    tagColor: "var(--muted-foreground)",
    idx: "03 / 04",
    idxColor: "var(--muted-foreground)",
    title: "GEO SERVICE\nLINE AT SCALE",
    by: "SEO AGENCY // 27 CLIENTS MONITORED IN ONE DASHBOARD",
    border: "var(--border)",
    bg: "var(--card)",
    tagBorder: "var(--border)",
    Visual: LeaderboardVisual,
  },
  {
    tag: "[ENTERPRISE]",
    tagBg: "var(--card)",
    tagColor: "var(--muted-foreground)",
    idx: "04 / 04",
    idxColor: "var(--muted-foreground)",
    title: "GLOBAL BRAND\nAI INFLUENCE MAP",
    by: "CMO VIEW // EXECUTIVE GEO DASHBOARD ACROSS 4 ENGINES",
    border: "var(--border)",
    bg: "var(--card)",
    tagBorder: "var(--border)",
    Visual: RadialVisual,
  },
];

export default function Showcase() {
  return (
      <section id="showcase" className="flex flex-col w-full bg-[var(--card)] pt-16 md:pt-[100px] pb-16 md:pb-[100px] gap-8 md:gap-[48px]">
      {/* Header */}
      <div className="px-6 md:px-[120px]">
        <SectionHeader
          label="[07] // GEO IN THE WILD"
          title={"REAL AI\nVISIBILITY WINS."}
          titleWidth="w-full max-w-[600px]"
        />
      </div>

      {/* 2x2 grid — no scroll/carousel interaction, everything visible at once */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[2px] px-6 md:px-[120px]">
        {slides.map((s, i) => (
          <div
            key={i}
            className="flex flex-col gap-[24px] p-6 md:p-[40px] w-full border-2"
            style={{ backgroundColor: s.bg, borderColor: s.border }}
          >
            <div className="dashboard-mock flex items-center justify-center h-[220px] md:h-[260px] w-full">
              <s.Visual />
            </div>
            <div className="flex flex-col gap-[8px]">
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
          </div>
        ))}
      </div>
    </section>
  );
}
