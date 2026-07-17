"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GlitchText from "./GlitchText";
import CollabCursors from "./CollabCursors";
import Link from "next/link";

const agents = [
  {
    name: "ChatGPT",
    image: "https://static.vecteezy.com/system/resources/previews/021/608/790/non_2x/chatgpt-logo-chat-gpt-icon-on-black-background-free-vector.jpg",
  },
  {
    name: "Claude",
    image: "https://media.licdn.com/dms/image/v2/D4E0BAQFko-zWIZk_pw/company-logo_200_200/B4EZhiRWKvHgAI-/0/1753995371543/claude_logo?e=2147483647&v=beta&t=CVNmFKyWig0Uo78oAr3II6KVLu_o0aXPtnt4S6XgOr8",
  },
  {
    name: "Gemini",
    image: "https://mir-s3-cdn-cf.behance.net/projects/404/994157188450701.Y3JvcCwxNjE2LDEyNjQsMCww.png",
  },
  {
    name: "Perplexity",
    image: "https://framerusercontent.com/images/gcMkPKyj2RX8EOEja8A1GWvCb7E.jpg?width=2000&height=2000",
  },
];

export default function Hero() {
  const [mounted, setMounted] = useState(false);
  const [agentIndex, setAgentIndex] = useState(0);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const id = setInterval(() => {
      setAgentIndex((prev) => (prev + 1) % agents.length);
    }, 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative flex flex-col items-center w-full bg-background py-16 px-6 md:py-[100px] md:px-[120px] overflow-hidden">

      {/* Badge */}
      <div className="flex items-center gap-[8px] h-[30px] px-[14px] bg-secondary border border-border">
        <div className="w-[6px] h-[6px] bg-accent shrink-0" />
        <span className="font-ibm-mono text-[9px] md:text-[10px] font-bold text-accent tracking-[2px] whitespace-nowrap">
          GEO · AEO · MCP — AI VISIBILITY PLATFORM
        </span>
      </div>

      <div className="h-8 md:h-[32px]" />

      {/* Static headline line 1 */}
      <h1 className="font-grotesk text-[clamp(32px,10vw,96px)] font-bold text-foreground tracking-[-1px] leading-none text-center w-full max-w-[1100px]">
        <GlitchText text="WIN THE AI" speed={45} delay={100} />
        <br />
        <GlitchText text="SEARCH ERA." speed={45} delay={400} />
      </h1>

      {/* Cycling agent line */}
      <h1 className="font-grotesk text-[clamp(32px,10vw,96px)] font-bold text-accent tracking-[-1px] leading-none text-center w-full max-w-[1100px] min-h-[1.2em] flex items-center justify-center gap-3 md:gap-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={agents[agentIndex].name}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="inline-flex items-center justify-center gap-3 md:gap-5"
          >
            <img
              src={agents[agentIndex].image}
              alt=""
              className="shrink-0 object-contain rounded-[4px]"
              style={{ width: "0.85em", height: "0.85em", minWidth: 28, minHeight: 28 }}
            />
            <span>{agents[agentIndex].name}</span>
          </motion.span>
        </AnimatePresence>
      </h1>

      <div className="h-8 md:h-[32px]" />

      {/* Sub-headline */}
      <p className="font-ibm-mono text-[13px] md:text-[15px] text-muted-foreground tracking-[1px] leading-[1.6] text-center w-full max-w-[800px]">
        BestSearch tracks where your brand ranks in every AI-generated answer.
        <br />
        Know who ranks above you, why they rank, and get an exact step-by-step playbook to outrank them.
      </p>

      <div className="h-10 md:h-[48px]" />

      {/* CTAs */}
      <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-[16px] w-full sm:w-auto">
        <Link
          href="/dashboard"
          className="flex items-center justify-center w-full sm:w-[220px] h-[56px] bg-accent hover:opacity-90 transition-colors"
        >
          <span className="font-grotesk text-[12px] font-bold text-[var(--accent-foreground)] tracking-[2px]">
            Start Free →
          </span>
        </Link>
        <a
          href="#features"
          className="flex items-center justify-center w-full sm:w-[200px] h-[56px] bg-background border-2 border-border hover:border-muted-foreground transition-colors"
        >
          <span className="font-ibm-mono text-[12px] text-muted-foreground tracking-[2px]">
            See How It Works
          </span>
        </a>
      </div>

      <div className="h-6 md:h-[24px]" />
      <p className="font-ibm-mono text-[11px] text-muted-foreground tracking-[2px] text-center">
        3 free scans/month // No credit card required // 5 AI engines
      </p>

      <div className="h-12 md:h-[64px]" />

      {/* Floating LLM cursor labels */}
      <CollabCursors />

      {/* GEO Tracker Dashboard SVG */}
      <div
        className="w-full max-w-[1000px] overflow-hidden"
        style={{ border: "1px solid var(--border)" }}
      >
        <GeoTrackerSVG mounted={mounted} />
      </div>
    </section>
  );
}

/* ─────────────── SVG Dashboard Illustration ─────────────── */

function GeoTrackerSVG({ mounted }: { mounted: boolean }) {
  type RankRow = { rank: string; name: string; score: number; barW: number; col: string; dim: boolean; you?: boolean };
  const rankRows: RankRow[] = [
    { rank: "01", name: "Blue Bottle",     score: 89, barW: 268, col: "var(--accent)", dim: false },
    { rank: "02", name: "Starbucks",       score: 74, barW: 223, col: "#CCCCCC",       dim: false },
    { rank: "03", name: "Intelligentsia",  score: 61, barW: 184, col: "#CCCCCC",       dim: false },
    { rank: "04", name: "La Colombe",      score: 45, barW: 136, col: "#888888",       dim: true  },
    { rank: "05", name: "YOUR BRAND",      score: 23, barW: 70,  col: "var(--accent)", dim: false, you: true },
  ];

  return (
    <>
      <style>{`
        @keyframes bs-scan { from{transform:translateY(-4px)} to{transform:translateY(504px)} }
        @keyframes bs-pulse { 0%,100%{opacity:1} 50%{opacity:0.25} }
        @keyframes bs-bar { from{width:0} to{width:var(--bw)} }
        .bs-scan { animation: bs-scan 7s linear infinite; }
        .bs-pulse { animation: bs-pulse 1.6s ease-in-out infinite; }
      `}</style>

      <svg
        viewBox="0 0 1000 500"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block", width: "100%", height: "auto" }}
      >
        {/* ── Background ── */}
        <rect width="1000" height="500" fill="#0A0A0A" />

        {/* Dot grid */}
        {Array.from({ length: 20 }, (_, c) =>
          Array.from({ length: 10 }, (_, r) => (
            <circle key={`${c}-${r}`} cx={c * 52 + 26} cy={r * 52 + 26} r="1" fill="#181818" />
          ))
        )}

        {/* Scan line */}
        <rect className="bs-scan" x="0" y="0" width="1000" height="4"
          fill="rgba(180,100,0,0.04)" />

        {/* ── Top bar ── */}
        <rect x="0" y="0" width="1000" height="44" fill="#101010" />
        <line x1="0" y1="44" x2="1000" y2="44" stroke="#1E1E1E" strokeWidth="1" />

        {/* Window dots */}
        <circle cx="18" cy="22" r="5" fill="#FF5F57" />
        <circle cx="32" cy="22" r="5" fill="#FEBC2E" />
        <circle cx="46" cy="22" r="5" fill="#28C840" />

        {/* Logo */}
        <rect x="66" y="14" width="9" height="9" fill="var(--accent)" />
        <text x="82" y="26" fontFamily="monospace" fontSize="10" fill="var(--accent)"
          fontWeight="700" letterSpacing="2">BESTSEARCH</text>

        {/* Live dot */}
        <circle className="bs-pulse" cx="920" cy="22" r="4" fill="#4ADE80" />
        <text x="930" y="26" fontFamily="monospace" fontSize="9" fill="#4ADE80"
          letterSpacing="1">LIVE</text>

        {/* ── Center divider ── */}
        <line x1="422" y1="44" x2="422" y2="500" stroke="#1A1A1A" strokeWidth="1" />

        {/* ════════════════════════════════ */}
        {/*  LEFT PANEL  (x 0–422)           */}
        {/* ════════════════════════════════ */}

        {/* QUERY SECTION */}
        <text x="22" y="68" fontFamily="monospace" fontSize="8" fill="var(--accent)"
          letterSpacing="2.5" fontWeight="700">TRACKING QUERY</text>

        <rect x="22" y="76" width="376" height="34" fill="#141414" />
        <rect x="22" y="76" width="2" height="34" fill="var(--accent)" />
        <text x="34" y="98" fontFamily="monospace" fontSize="11" fill="#E8E8E8">
          best coffee shops in NYC
        </text>

        {/* Variations badge */}
        <rect x="284" y="82" width="104" height="20" fill="none"
          stroke="var(--accent)" strokeWidth="0.75" strokeDasharray="3 2" />
        <text x="292" y="96" fontFamily="monospace" fontSize="7.5" fill="var(--accent)"
          letterSpacing="1">15 VARIATIONS</text>

        {/* ENGINE RESULTS label */}
        <text x="22" y="132" fontFamily="monospace" fontSize="8" fill="#444"
          letterSpacing="2.5">ENGINE RESULTS</text>

        {/* ── GPT card (top-left) ── */}
        <rect x="22" y="142" width="188" height="74" fill="#121212"
          stroke="#1E1E1E" strokeWidth="1" />
        <circle cx="46" cy="166" r="13" fill="#0D1A12" />
        <text x="41" y="171" fontFamily="monospace" fontSize="11" fill="#4ADE80" fontWeight="700">G</text>
        <text x="66" y="162" fontFamily="monospace" fontSize="9" fill="#666" letterSpacing="1">GPT-4o</text>
        <text x="66" y="176" fontFamily="monospace" fontSize="12" fill="#E8E8E8" fontWeight="700">#2</text>
        <text x="28" y="203" fontFamily="monospace" fontSize="7" fill="#444">SCORE</text>
        {([0,1,2,3] as number[]).map(i => (
          <rect key={i} x={58 + i * 17} y={191} width="11" height="8" rx="1"
            fill="#4ADE80" opacity="0.75" />
        ))}
        <rect x={58 + 4 * 17} y={191} width="11" height="8" rx="1" fill="#222" />
        <text x="160" y="202" fontFamily="monospace" fontSize="9" fill="#4ADE80" fontWeight="700">76</text>

        {/* ── Perplexity card (top-right) — featured ── */}
        <rect x="214" y="142" width="188" height="74" fill="#130F00"
          stroke="var(--accent)" strokeWidth="1.5" />
        <rect x="214" y="142" width="188" height="3" fill="var(--accent)" />
        <circle cx="238" cy="166" r="13" fill="rgba(200,100,0,0.12)" />
        <text x="232" y="171" fontFamily="monospace" fontSize="11" fill="var(--accent)" fontWeight="700">P</text>
        <text x="258" y="162" fontFamily="monospace" fontSize="9" fill="#999" letterSpacing="1">Perplexity</text>
        <text x="258" y="176" fontFamily="monospace" fontSize="12" fill="var(--accent)" fontWeight="700">#1</text>
        <text x="220" y="203" fontFamily="monospace" fontSize="7" fill="#664400">SCORE</text>
        {([0,1,2,3,4] as number[]).map(i => (
          <rect key={i} x={252 + i * 17} y={191} width="11" height="8" rx="1"
            fill="var(--accent)" opacity="0.9" />
        ))}
        <text x="354" y="202" fontFamily="monospace" fontSize="9" fill="var(--accent)" fontWeight="700">89</text>

        {/* ── Gemini card (bottom-left) ── */}
        <rect x="22" y="220" width="188" height="74" fill="#121212"
          stroke="#1E1E1E" strokeWidth="1" />
        <circle cx="46" cy="244" r="13" fill="#0D1020" />
        <text x="41" y="249" fontFamily="monospace" fontSize="11" fill="#60A5FA" fontWeight="700">G</text>
        <text x="66" y="240" fontFamily="monospace" fontSize="9" fill="#666" letterSpacing="1">Gemini</text>
        <text x="66" y="254" fontFamily="monospace" fontSize="12" fill="#E8E8E8" fontWeight="700">#4</text>
        <text x="28" y="281" fontFamily="monospace" fontSize="7" fill="#444">SCORE</text>
        {([0,1] as number[]).map(i => (
          <rect key={i} x={58 + i * 17} y={269} width="11" height="8" rx="1"
            fill="#60A5FA" opacity="0.7" />
        ))}
        {([2,3,4] as number[]).map(i => (
          <rect key={i} x={58 + i * 17} y={269} width="11" height="8" rx="1" fill="#1E1E1E" />
        ))}
        <text x="160" y="280" fontFamily="monospace" fontSize="9" fill="#60A5FA" fontWeight="700">41</text>

        {/* ── Claude card (bottom-right) ── */}
        <rect x="214" y="220" width="188" height="74" fill="#121212"
          stroke="#1E1E1E" strokeWidth="1" />
        <circle cx="238" cy="244" r="13" fill="#150C1A" />
        <text x="232" y="249" fontFamily="monospace" fontSize="11" fill="#C084FC" fontWeight="700">C</text>
        <text x="258" y="240" fontFamily="monospace" fontSize="9" fill="#666" letterSpacing="1">Claude</text>
        <text x="258" y="254" fontFamily="monospace" fontSize="12" fill="#E8E8E8" fontWeight="700">#3</text>
        <text x="220" y="281" fontFamily="monospace" fontSize="7" fill="#444">SCORE</text>
        {([0,1,2] as number[]).map(i => (
          <rect key={i} x={252 + i * 17} y={269} width="11" height="8" rx="1"
            fill="#C084FC" opacity="0.75" />
        ))}
        {([3,4] as number[]).map(i => (
          <rect key={i} x={252 + i * 17} y={269} width="11" height="8" rx="1" fill="#1E1E1E" />
        ))}
        <text x="354" y="280" fontFamily="monospace" fontSize="9" fill="#C084FC" fontWeight="700">58</text>

        {/* Scan complete status */}
        <circle cx="32" cy="318" r="4" fill="#4ADE80" />
        <text x="44" y="323" fontFamily="monospace" fontSize="9" fill="#4ADE80" letterSpacing="1">
          SCAN COMPLETE
        </text>
        <text x="220" y="323" fontFamily="monospace" fontSize="7.5" fill="#333">· 2s ago</text>

        {/* Quick-win recommendation */}
        <rect x="22" y="336" width="376" height="56" fill="#0B1A0B" />
        <rect x="22" y="336" width="3" height="56" fill="#4ADE80" />
        <text x="34" y="354" fontFamily="monospace" fontSize="7.5" fill="#4ADE80"
          letterSpacing="1.5" fontWeight="700">QUICK WIN</text>
        <text x="34" y="370" fontFamily="monospace" fontSize="9" fill="#CCCCCC">
          Add FAQ schema → +2 positions
        </text>
        <text x="34" y="384" fontFamily="monospace" fontSize="7.5" fill="#3A6A3A">
          Effort: 1–3 days · Impact: HIGH
        </text>

        {/* Citation sources strip */}
        <rect x="22" y="404" width="376" height="30" fill="#111111" stroke="#191919" strokeWidth="1" />
        <text x="32" y="424" fontFamily="monospace" fontSize="7.5" fill="#444" letterSpacing="1.5">CITATIONS</text>
        <text x="110" y="424" fontFamily="monospace" fontSize="8" fill="var(--accent)" fontWeight="700">
          12 domains tracked
        </text>
        <text x="302" y="424" fontFamily="monospace" fontSize="7" fill="#333">
          Yelp, TripAdvisor…
        </text>

        {/* MCP API strip */}
        <rect x="22" y="446" width="376" height="28" fill="none"
          stroke="#222" strokeWidth="0.75" strokeDasharray="4 3" />
        <text x="32" y="464" fontFamily="monospace" fontSize="7.5" fill="#333" letterSpacing="1">
          MCP API
        </text>
        <text x="108" y="464" fontFamily="monospace" fontSize="7.5" fill="#333">
          track_visibility() · audit_brand() · get_recommendations()
        </text>

        {/* ════════════════════════════════ */}
        {/*  RIGHT PANEL  (x 442–1000)       */}
        {/* ════════════════════════════════ */}

        {/* Score label */}
        <text x="450" y="68" fontFamily="monospace" fontSize="8" fill="#555"
          letterSpacing="2.5">AI VISIBILITY SCORE™</text>

        {/* Big score */}
        <text x="450" y="118" fontFamily="monospace" fontSize="58" fill="var(--accent)"
          fontWeight="700" letterSpacing="-3">73</text>
        <text x="536" y="90" fontFamily="monospace" fontSize="15" fill="#333">/100</text>
        <text x="536" y="110" fontFamily="monospace" fontSize="9" fill="#4ADE80">↑ +12 pts</text>
        <text x="536" y="124" fontFamily="monospace" fontSize="7.5" fill="#333">vs last week</text>

        {/* Progress bar */}
        <rect x="450" y="128" width="530" height="9" fill="#181818" rx="2" />
        <rect x="450" y="128" width="387" height="9" fill="var(--accent)" rx="2" opacity="0.85" />
        <rect x="835" y="125" width="1" height="16" fill="#2A2A2A" />
        <text x="842" y="136" fontFamily="monospace" fontSize="7" fill="#333">73%</text>

        {/* Rankings label + divider */}
        <text x="450" y="162" fontFamily="monospace" fontSize="8" fill="#555"
          letterSpacing="2.5">GLOBAL RANKING</text>
        <line x1="450" y1="168" x2="978" y2="168" stroke="#1A1A1A" strokeWidth="1" />

        {/* Ranking rows */}
        {rankRows.map((row, i) => {
          const y = 186 + i * 40;
          return (
            <g
              key={i}
              style={{
                opacity: mounted ? 1 : 0,
                transition: `opacity 0.5s ease ${0.15 + i * 0.09}s`,
              }}
            >
              {row.you && (
                <>
                  <rect x="450" y={y - 5} width="528" height="30"
                    fill="rgba(180,90,0,0.07)" />
                  <rect x="450" y={y - 5} width="2" height="30"
                    fill="var(--accent)" />
                </>
              )}
              <text x="460" y={y + 14} fontFamily="monospace" fontSize="8"
                fill={row.you ? "var(--accent)" : "#444"} fontWeight="700">
                {row.rank}
              </text>
              <text x="496" y={y + 14} fontFamily="monospace" fontSize="9.5"
                fill={row.col} fontWeight={row.you ? "700" : "400"}>
                {row.you ? "↳ " : ""}{row.name}
              </text>
              <rect x="662" y={y + 5} width={row.barW} height="7" rx="1"
                fill={row.you ? "var(--accent)" : (row.dim ? "#252525" : "#2D2D2D")}
                opacity={row.you ? 0.9 : 0.7} />
              <text x="970" y={y + 14} fontFamily="monospace" fontSize="9.5"
                fill={row.col} textAnchor="end"
                fontWeight={row.you ? "700" : "400"}>
                {row.score}
              </text>
            </g>
          );
        })}

        {/* Recommendations */}
        <line x1="450" y1="388" x2="978" y2="388" stroke="#1A1A1A" strokeWidth="1" />
        <text x="450" y="408" fontFamily="monospace" fontSize="8" fill="#555"
          letterSpacing="2.5">RECOMMENDATIONS</text>

        {(["→ Claim Google Business listing", "→ Get on Eater NY · Thrillist", "→ Add FAQ schema to site"] as const).map(
          (rec, i) => (
            <text key={i} x="450" y={426 + i * 16} fontFamily="monospace" fontSize="8"
              fill={i === 0 ? "#AAAAAA" : i === 1 ? "#666" : "#444"}>
              {rec}
            </text>
          )
        )}

        {/* AEO future teaser */}
        <rect x="786" y="396" width="186" height="72" fill="#0A0B18"
          stroke="#20204A" strokeWidth="0.75" strokeDasharray="3 2" />
        <text x="796" y="414" fontFamily="monospace" fontSize="7.5"
          fill="#5060CC" letterSpacing="1.5" fontWeight="700">AEO — PHASE 6</text>
        <text x="796" y="430" fontFamily="monospace" fontSize="7" fill="#303060">
          Citation share tracking
        </text>
        <text x="796" y="446" fontFamily="monospace" fontSize="7" fill="#303060">
          Prompt cluster monitor
        </text>
        <text x="796" y="462" fontFamily="monospace" fontSize="7" fill="#303060">
          Content scoring engine
        </text>

      </svg>
    </>
  );
}
