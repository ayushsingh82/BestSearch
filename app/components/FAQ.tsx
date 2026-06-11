"use client";

import { useState } from "react";
import SectionHeader from "./SectionHeader";

const faqs = [
  {
    question: "WHAT IS BESTSEARCH?",
    answer:
      "BESTSEARCH IS THE COMPLETE GEO (GENERATIVE ENGINE OPTIMIZATION) PLATFORM FOR MODERN MARKETERS. TRACK, ANALYZE, OPTIMIZE, AND MEASURE YOUR BRAND'S AI PRESENCE ACROSS CHATGPT, PERPLEXITY, GEMINI, CLAUDE, AND COPILOT — ALL IN ONE DASHBOARD.",
    defaultOpen: true,
  },
  { question: "WHAT IS THE AI VISIBILITY SCORE™?", answer: "OUR PROPRIETARY METRIC THAT SHOWS EXACTLY WHERE YOUR BRAND RANKS IN AI ANSWERS VS. COMPETITORS. TRACK CITATIONS, MENTIONS, AND SHARE-OF-VOICE ACROSS MAJOR AI ENGINES." },
  { question: "HOW DOES THE 7-DAY FREE TRIAL WORK?", answer: "START YOUR FREE TRIAL WITH NO CREDIT CARD. GET FULL ACCESS TO MULTI-ENGINE COVERAGE, THE 5M+ PROMPT LIBRARY, AI VISIBILITY SCORE, AND TRAFFIC IMPACT ANALYTICS. CANCEL ANYTIME." },
  { question: "WHICH AI ENGINES DO YOU TRACK?", answer: "CHATGPT, PERPLEXITY, GEMINI, CLAUDE, AND COPILOT — ALL IN ONE DASHBOARD. WE DETECT CRAWLERS LIKE GPTBOT AND CLAUDEBOT AND CORRELATE AI REFERRAL TRAFFIC WITH REVENUE." },
  { question: "WHAT IS THE COMPETITOR BATTLEMAP?", answer: "SEE YOUR RIVALS' AI RANKINGS CHANGE IN REAL-TIME. KNOW WHICH SOURCES AI TRUSTS MOST AND OPTIMIZE YOUR DOMAIN SIGNALS TO WIN IN THE AI SEARCH ERA." },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
      <section id="faq" className="flex flex-col w-full bg-[var(--background)] py-16 px-6 md:py-[100px] md:px-[120px]">
      <div className="w-full max-w-[480px]">
        <SectionHeader
          label="[08] // FAQ"
          title={"GOT\nQUESTIONS?"}
          subtitle="EVERYTHING YOU NEED TO KNOW ABOUT GEO AND AI VISIBILITY."
          titleWidth="w-full"
          subtitleWidth="w-full"
        />
      </div>

      <div className="h-10 md:h-[64px]" />

      {/* FAQ items */}
      <div className="flex flex-col w-full">
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={i} className="flex flex-col w-full border-t border-t-[var(--border)]">
              <button
                className="flex items-center justify-between w-full py-5 md:h-[72px] text-left gap-4"
                onClick={() => setOpenIndex(isOpen ? -1 : i)}
              >
                <span className="font-grotesk text-[14px] md:text-[16px] font-bold text-foreground tracking-[1px]">
                  {faq.question}
                </span>
                <div
                  className="flex items-center justify-center w-[32px] h-[32px] shrink-0"
                  style={{ backgroundColor: isOpen ? "var(--accent)" : "var(--secondary)", border: isOpen ? "none" : "1px solid var(--border)" }}
                >
                  <span
                    className="font-ibm-mono text-[14px] font-bold"
                    style={{ color: isOpen ? "var(--background)" : "var(--foreground)" }}
                  >
                    {isOpen ? "—" : "+"}
                  </span>
                </div>
              </button>
              {isOpen && faq.answer && (
                <div className="pb-8">
                  <p className="font-ibm-mono text-[12px] md:text-[13px] text-muted-foreground tracking-[1px] leading-[1.6]">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          );
        })}
        <div className="border-t border-t-[var(--border)]" />
      </div>

      {/* CTA */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-[16px] pt-10 md:pt-[48px]">
        <span className="font-ibm-mono text-[13px] text-muted-foreground tracking-[1px]">
          STILL HAVE QUESTIONS?
        </span>
        <span className="font-ibm-mono text-[13px] font-bold text-[var(--accent)] tracking-[1px] cursor-pointer hover:underline">
          TALK TO A HUMAN &gt;
        </span>
      </div>
    </section>
  );
}
