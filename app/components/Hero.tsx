"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import GlitchText from "./GlitchText";
import CollabCursors from "./CollabCursors";
import Link from "next/link";

const agents = [{ name: "ChatGPT" }, { name: "Claude" }, { name: "Gemini" }, { name: "Perplexity" }];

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

      {/* Fading dot pattern on both sides */}
      <div aria-hidden="true" className="lb-dots lb-dots-left" />
      <div aria-hidden="true" className="lb-dots lb-dots-right" />

      {/* Badge */}
      <div className="flex items-center gap-[8px] h-[30px] px-[14px] bg-transparent border border-border">
        <div className="w-[6px] h-[6px] bg-accent shrink-0" />
        <span className="font-ibm-mono text-[9px] md:text-[10px] font-bold text-accent tracking-[2px] whitespace-nowrap">
          GEO · AEO · MCP — AI VISIBILITY PLATFORM
        </span>
      </div>

      <div className="h-8 md:h-[32px]" />

      {/* Static headline line 1 */}
      <h1 className="lb-display text-[clamp(40px,10vw,104px)] text-foreground text-center w-full max-w-[1100px]">
        <GlitchText text="WIN THE AI" speed={45} delay={100} />
        <br />
        <GlitchText text="SEARCH ERA." speed={45} delay={400} />
      </h1>

      {/* Cycling agent line */}
      <h1 className="lb-display text-[clamp(40px,10vw,104px)] text-accent text-center w-full max-w-[1100px] min-h-[1.2em] flex items-center justify-center gap-3 md:gap-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={agents[agentIndex].name}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="inline-flex items-center justify-center gap-3 md:gap-5"
          >
            <span aria-hidden="true" className="flex items-center justify-center shrink-0 w-[0.8em] h-[0.8em] bg-accent text-[var(--background)]">
              <span className="text-[0.5em] leading-none">{agents[agentIndex].name[0]}</span>
            </span>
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
        className="relative z-30 w-full max-w-[1000px] overflow-hidden"
        style={{ border: "1px solid var(--border)" }}
      >
        <GeoTrackerMock mounted={mounted} />
      </div>
    </section>
  );
}

/* ─────────────── Dashboard mock (HTML/flexbox — no hand-placed SVG coordinates) ─────────────── */

const mockNav = [
  "M3 11.5 12 4l9 7.5M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9",
  "M3 12h4l3 8 4-16 3 8h4",
  "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11",
  "M3 3v18h18M8 17V10m5 7V6m5 11v-4",
];

const engineRows = [
  { name: "Perplexity", rank: "#1", score: 89 },
  { name: "GPT-4o", rank: "#2", score: 76 },
  { name: "Claude", rank: "#3", score: 58 },
  { name: "Gemini", rank: "#4", score: 41 },
];

const rankRows = [
  { rank: "1", name: "Blue Bottle", score: 89 },
  { rank: "2", name: "Starbucks", score: 74 },
  { rank: "3", name: "Intelligentsia", score: 61 },
  { rank: "4", name: "La Colombe", score: 45 },
  { rank: "5", name: "Your brand", score: 23, you: true },
];

const label = "text-[11px] uppercase text-muted-foreground";

function GeoTrackerMock({ mounted }: { mounted: boolean }) {
  return (
    <div className="flex bg-[var(--card)] text-left text-foreground">
      {/* Icon sidebar, as in the real dashboard */}
      <div className="hidden md:flex flex-col items-center gap-3 w-[56px] shrink-0 py-4 border-r border-[var(--border)]">
        <span className="w-7 h-7 mb-2 bg-accent" />
        {mockNav.map((d, i) => (
          <span key={d} className={`flex items-center justify-center w-8 h-8 ${i === 1 ? "bg-[var(--secondary)] text-accent" : "text-muted-foreground"}`}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d={d} />
            </svg>
          </span>
        ))}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-3 px-5 h-14 border-b border-[var(--border)]">
          <div className="min-w-0">
            <span className="block text-[15px] font-bold">Overview</span>
            <span className="block text-[12px] text-muted-foreground truncate">best coffee shops in NYC</span>
          </div>
        </div>

        {/* Headline numbers */}
        <div className="grid grid-cols-3 border-b border-[var(--border)]">
          {[
            { k: "AI Visibility Score™", v: "73", n: "↑ +12 pts vs last week" },
            { k: "Global ranking", v: "#5", n: "Your brand" },
            { k: "Intent variations", v: "15", n: "4 AI engines" },
          ].map((c, i) => (
            <div key={c.k} className={`px-4 md:px-5 py-4 ${i ? "border-l border-[var(--border)]" : ""}`}>
              <span className={label}>{c.k}</span>
              <span className="block text-[28px] md:text-[34px] font-bold leading-tight tabular-nums">{c.v}</span>
              <span className={`block text-[11px] ${i === 0 ? "text-accent" : "text-muted-foreground"}`}>{c.n}</span>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-[3fr_2fr]">
          {/* Trend and engines */}
          <div className="p-5 md:border-r border-[var(--border)]">
            <span className={label}>8-week trend</span>
            <div className="relative mt-3 mb-5">
              <div className="absolute inset-0 flex flex-col justify-between">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="block border-t border-[var(--border)]" />
                ))}
              </div>
              <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="relative w-full h-[110px]">
                <path d="M0,52 L28,46 L57,42 L86,44 L114,33 L143,25 L171,18 L200,9 L200,60 L0,60 Z" fill="var(--accent)" opacity="0.08" />
                <path d="M0,52 L28,46 L57,42 L86,44 L114,33 L143,25 L171,18 L200,9" fill="none" stroke="var(--accent)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
            {engineRows.map((row) => (
              <div key={row.name} className="flex items-center gap-3 py-2 border-t border-[var(--border)]">
                <span className="w-[80px] shrink-0 text-[13px]">{row.name}</span>
                <span className="w-6 shrink-0 text-[12px] text-muted-foreground">{row.rank}</span>
                <span className="flex-1 h-[6px] bg-[var(--secondary)]">
                  <span
                    className="block h-full bg-accent transition-[width] duration-700"
                    style={{ width: mounted ? `${row.score}%` : 0 }}
                  />
                </span>
                <span className="w-6 text-right text-[13px] font-bold tabular-nums">{row.score}</span>
              </div>
            ))}
          </div>

          {/* Leaderboard */}
          <div className="p-5 flex flex-col">
            <span className={`${label} mb-2`}>Global ranking</span>
            {rankRows.map((row) => (
              <div
                key={row.rank}
                className={`flex items-center gap-3 px-2 py-[10px] border-t border-[var(--border)] text-[13px] ${
                  row.you ? "text-accent font-bold bg-[var(--secondary)]" : ""
                }`}
              >
                <span className="w-4 shrink-0 text-muted-foreground tabular-nums">{row.rank}</span>
                <span className="flex-1 truncate">{row.name}</span>
                <span className="tabular-nums">{row.score}</span>
              </div>
            ))}
            <p className="mt-auto pt-4 text-[12px] text-muted-foreground">
              → Claim your Google Business listing to close the gap
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
