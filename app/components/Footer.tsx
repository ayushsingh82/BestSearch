"use client";

import { usePathname } from "next/navigation";

const productLinks = ["FEATURES", "PRICING", "CHANGELOG", "ROADMAP"];
const companyLinks = ["ABOUT", "BLOG", "CAREERS"];
const resourceLinks = [/* "DOCS", */ "COMPONENTS", "COMMUNITY"];

export default function Footer() {
  if (usePathname().startsWith("/dashboard")) return null;

  return (
    <footer className="section-dark flex flex-col w-full bg-[var(--card)] border-t border-t-[var(--border)]">
      {/* Top */}
      <div className="flex flex-col md:flex-row gap-12 md:gap-[80px] w-full max-w-[1140px] mx-auto px-6 md:px-[36px] py-12">
        {/* Brand */}
        <div className="flex flex-col gap-6 md:w-[280px] md:shrink-0">
          <div className="flex items-center gap-[12px]">
            <svg width="32" height="32" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="34" height="34" rx="9" fill="var(--accent)" />
              <path d="M6 17L28 8L19 28L16 21L6 17Z" fill="white" />
              <path d="M16 21L17.5 19.5L19 28L16 21Z" fill="white" opacity="0.55" />
              <circle cx="22.5" cy="22.5" r="4" fill="var(--accent)" />
              <circle cx="22.5" cy="22.5" r="2.6" fill="none" stroke="white" strokeWidth="1.5" />
              <line x1="24.3" y1="24.3" x2="26" y2="26" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="font-grotesk text-[16px] font-bold text-[var(--accent)] tracking-[3px]">
              BestSearch
            </span>
          </div>
          <p className="font-ibm-mono text-[11px] text-[var(--foreground)]/80 tracking-[1px] leading-[1.6] max-w-[260px]">
            THE COMPLETE GEO PLATFORM FOR MODERN MARKETERS. TRACK, ANALYZE, OPTIMIZE AI PRESENCE.
          </p>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-3 md:flex md:flex-1 md:justify-end gap-8 md:gap-[80px]">
          {[
            { heading: "PRODUCT", links: productLinks },
            { heading: "COMPANY", links: companyLinks },
            { heading: "RESOURCES", links: resourceLinks },
          ].map((col) => (
            <div key={col.heading} className="flex flex-col gap-4 md:gap-[20px]">
              <span className="font-grotesk text-[11px] font-bold text-[var(--foreground)] tracking-[2px]">
                {col.heading}
              </span>
              {col.links.map((link) => (
                <a
                  key={link}
                  href={link === "BLOG" ? "/blog" : "#"}
                  className="font-ibm-mono text-[12px] text-[var(--foreground)]/80 tracking-[1px] hover:text-[var(--foreground)] transition-colors"
                >
                  {link}
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-[calc(100%-48px)] max-w-[1068px] mx-auto py-4 md:h-[56px] border-y border-y-[var(--border)] gap-3 sm:gap-0">
        <span className="font-ibm-mono text-[11px] text-[var(--foreground)]/70 tracking-[1px]">
          © 2025 BestSearch. All rights reserved.
        </span>
        <div className="flex items-center gap-6 md:gap-[32px]">
          <a href="#" className="font-ibm-mono text-[11px] text-[var(--foreground)]/70 tracking-[1px] hover:text-[var(--foreground)] transition-colors">
            PRIVACY
          </a>
          <a href="#" className="font-ibm-mono text-[11px] text-[var(--foreground)]/70 tracking-[1px] hover:text-[var(--foreground)] transition-colors">
            TERMS
          </a>
          <span className="font-ibm-mono text-[11px] font-bold text-[var(--accent)] tracking-[1px]">
            V2.0.1
          </span>
        </div>
      </div>

      {/* The name in large dotted letters. Decorative, the brand is already in the footer. */}
      <svg className="block w-full max-w-[1140px] mx-auto px-6 my-5" viewBox="0 0 1000 190" aria-hidden="true">
        <defs>
          <pattern id="footer-dots" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="2.1" fill="var(--foreground)" />
          </pattern>
        </defs>
        <text x="500" y="145" textAnchor="middle" textLength="980" lengthAdjust="spacingAndGlyphs" fill="url(#footer-dots)" className="font-grotesk text-[200px] font-bold tracking-[-8px]">
          bestsearch
        </text>
      </svg>
    </footer>
  );
}
