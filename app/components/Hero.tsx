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
      <div className="flex items-center gap-[8px] h-[30px] px-[14px] bg-transparent border border-border">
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
        Your customers are asking ChatGPT, not Google. See if you show up.
        <br />
        Track your rank across 5 AI engines, know exactly why you&apos;re missing, and get the fixes to outrank whoever&apos;s winning.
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

      {/* GEO Tracker Dashboard mock */}
      <div
        className="w-full max-w-[1000px] overflow-hidden"
        style={{ border: "1px solid var(--border)" }}
      >
        <GeoTrackerMock mounted={mounted} />
      </div>
    </section>
  );
}

/* ─────────────── Dashboard mock (HTML/flexbox — no hand-placed SVG coordinates) ─────────────── */

function Sparkline() {
  return (
    <svg viewBox="0 0 200 48" className="w-full h-12" preserveAspectRatio="none">
      <polyline
        points="0,40 32,35 64,31 96,33 128,24 160,17 200,8"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="200" cy="8" r="3.5" fill="var(--accent)" />
    </svg>
  );
}

function GeoTrackerMock({ mounted }: { mounted: boolean }) {
  type EngineRow = { name: string; rank: string; score: number; color: string; image: string };
  const engineRows: EngineRow[] = [
    { name: "Perplexity", rank: "#1", score: 89, color: "var(--accent)", image: agents.find((a) => a.name === "Perplexity")!.image },
    { name: "GPT-4o", rank: "#2", score: 76, color: "#4ADE80", image: agents.find((a) => a.name === "ChatGPT")!.image },
    { name: "Claude", rank: "#3", score: 58, color: "#C084FC", image: agents.find((a) => a.name === "Claude")!.image },
    { name: "Gemini", rank: "#4", score: 41, color: "#60A5FA", image: agents.find((a) => a.name === "Gemini")!.image },
  ];

  type RankRow = { rank: string; name: string; score: number; pct: number; you?: boolean; dim?: boolean };
  const rankRows: RankRow[] = [
    { rank: "01", name: "Blue Bottle",    score: 89, pct: 100 },
    { rank: "02", name: "Starbucks",      score: 74, pct: 83 },
    { rank: "03", name: "Intelligentsia", score: 61, pct: 68 },
    { rank: "04", name: "La Colombe",     score: 45, pct: 51, dim: true },
    { rank: "05", name: "YOUR BRAND",     score: 23, pct: 26, you: true },
  ];

  return (
    <div className="dashboard-mock font-mono" style={{ background: "var(--mock-bg)" }}>
      {/* Top chrome bar */}
      <div className="flex items-center gap-2 h-11 px-4" style={{ background: "var(--mock-chrome-bg)", borderBottom: "1px solid var(--mock-chrome-border)" }}>
        <span className="w-[10px] h-[10px] rounded-full" style={{ background: "#FF5F57" }} />
        <span className="w-[10px] h-[10px] rounded-full" style={{ background: "#FEBC2E" }} />
        <span className="w-[10px] h-[10px] rounded-full" style={{ background: "#28C840" }} />
        <span className="w-[9px] h-[9px] ml-3" style={{ background: "var(--accent)" }} />
        <span className="text-[11px] font-bold tracking-[2px]" style={{ color: "var(--accent)" }}>BESTSEARCH</span>
        <span className="ml-auto flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#4ADE80" }} />
          <span className="text-[10px] tracking-[1px]" style={{ color: "#4ADE80" }}>LIVE</span>
        </span>
      </div>

      <div className="flex flex-col md:flex-row">
        {/* Left: the scan */}
        <div className="flex-1 p-5 md:p-6 md:border-r" style={{ borderColor: "var(--mock-border)" }}>
          <span className="block text-[10px] font-bold tracking-[2px] mb-2" style={{ color: "var(--accent)" }}>
            TRACKING QUERY
          </span>
          <div className="px-4 py-3 mb-3" style={{ background: "var(--mock-panel-bg)", borderLeft: "2px solid var(--accent)" }}>
            <span className="text-[14px] md:text-[15px]" style={{ color: "var(--mock-text)" }}>
              best coffee shops in NYC
            </span>
          </div>
          <p className="text-[10px] mb-5 leading-relaxed" style={{ color: "var(--mock-text-faint)" }}>
            → expanded into 15 intent variations, scanned across 4 AI engines
          </p>

          <div className="flex flex-col">
            {engineRows.map((row, i) => (
              <div
                key={row.name}
                className="flex items-center gap-3 py-3"
                style={{
                  borderBottom: i < engineRows.length - 1 ? "1px solid var(--mock-border-soft)" : "none",
                  opacity: mounted ? 1 : 0,
                  transition: `opacity 0.5s ease ${0.1 + i * 0.08}s`,
                }}
              >
                <span
                  className="flex items-center justify-center w-8 h-8 rounded-full shrink-0 overflow-hidden"
                  style={{ border: `1.5px solid ${row.color}`, background: "var(--mock-avatar-bg)" }}
                >
                  <img src={row.image} alt={row.name} className="w-full h-full object-cover" />
                </span>
                <span className="w-[74px] shrink-0">
                  <span className="block text-[11px]" style={{ color: "var(--mock-text-muted)" }}>{row.name}</span>
                  <span className="block text-[16px] font-bold" style={{ color: "var(--mock-text)" }}>{row.rank}</span>
                </span>
                <span className="flex-1 h-[4px] rounded-sm overflow-hidden" style={{ background: "var(--mock-track-bg)" }}>
                  <span
                    className="block h-full rounded-sm"
                    style={{ width: `${row.score}%`, background: row.color, opacity: 0.9 }}
                  />
                </span>
                <span className="w-8 text-right text-[13px] font-bold shrink-0" style={{ color: row.color }}>
                  {row.score}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 mt-4">
            <span className="w-2 h-2 rounded-full" style={{ background: "#4ADE80" }} />
            <span className="text-[10px] tracking-[1px]" style={{ color: "#4ADE80" }}>SCAN COMPLETE</span>
            <span className="text-[10px]" style={{ color: "var(--mock-text-whisper)" }}>· 2s ago</span>
          </div>
        </div>

        {/* Right: the score */}
        <div className="flex-1 p-5 md:p-6">
          <span className="block text-[10px] font-bold tracking-[2px] mb-3" style={{ color: "var(--mock-text-faint)" }}>
            AI VISIBILITY SCORE™
          </span>

          <div className="flex items-end gap-3 mb-4">
            <span className="text-[52px] md:text-[58px] font-bold leading-none tracking-tight" style={{ color: "var(--accent)" }}>
              73
            </span>
            <span className="text-[14px] mb-1" style={{ color: "var(--mock-text-ghost)" }}>/100</span>
            <span className="flex flex-col mb-1 ml-1">
              <span className="text-[11px] font-bold" style={{ color: "#4ADE80" }}>↑ +12 pts</span>
              <span className="text-[9px]" style={{ color: "var(--mock-text-whisper)" }}>vs last week</span>
            </span>
          </div>

          <div className="h-[5px] rounded-sm overflow-hidden mb-5" style={{ background: "var(--mock-track-bg)" }}>
            <div className="h-full rounded-sm" style={{ width: "73%", background: "var(--accent)", opacity: 0.9 }} />
          </div>

          <span className="block text-[9px] font-bold tracking-[1.5px] mb-1" style={{ color: "var(--mock-text-whisper)" }}>
            8-WEEK TREND
          </span>
          <div className="mb-5 max-w-[220px]">
            <Sparkline />
          </div>

          <span className="block text-[10px] font-bold tracking-[2px] mb-2 pt-1" style={{ color: "var(--mock-text-faint)", borderTop: "1px solid var(--mock-border)" }}>
            GLOBAL RANKING
          </span>

          <div className="flex flex-col">
            {rankRows.map((row, i) => (
              <div
                key={row.rank}
                className="flex items-center gap-3 py-2"
                style={{
                  background: row.you ? "rgba(180,90,0,0.08)" : "transparent",
                  borderLeft: row.you ? "2px solid var(--accent)" : "2px solid transparent",
                  paddingLeft: row.you ? "6px" : "8px",
                  opacity: mounted ? 1 : 0,
                  transition: `opacity 0.5s ease ${0.15 + i * 0.09}s`,
                }}
              >
                <span className="text-[9px] font-bold w-5 shrink-0" style={{ color: row.you ? "var(--accent)" : "var(--mock-text-faint)" }}>
                  {row.rank}
                </span>
                <span
                  className="text-[11px] w-[92px] shrink-0 truncate"
                  style={{ color: row.you ? "var(--accent)" : row.dim ? "var(--mock-text-muted)" : "var(--mock-text-secondary)", fontWeight: row.you ? 700 : 400 }}
                >
                  {row.you ? "↳ " : ""}{row.name}
                </span>
                <span className="flex-1 h-[3px] rounded-sm overflow-hidden" style={{ background: "var(--mock-track-bg)" }}>
                  <span
                    className="block h-full rounded-sm"
                    style={{ width: `${row.pct}%`, background: row.you ? "var(--accent)" : row.dim ? "var(--mock-text-ghost)" : "var(--mock-text-faintest)" }}
                  />
                </span>
                <span
                  className="text-[11px] w-6 text-right shrink-0"
                  style={{ color: row.you ? "var(--accent)" : "var(--mock-text-secondary)", fontWeight: row.you ? 700 : 400 }}
                >
                  {row.score}
                </span>
              </div>
            ))}
          </div>

          <p className="text-[10px] mt-4 pt-3" style={{ color: "var(--mock-text-dim)", borderTop: "1px solid var(--mock-border)" }}>
            → Claim your Google Business listing to close the gap
          </p>
        </div>
      </div>
    </div>
  );
}
