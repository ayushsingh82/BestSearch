const productLinks = ["FEATURES", "PRICING", "CHANGELOG", "ROADMAP"];
const companyLinks = ["ABOUT", "BLOG", "CAREERS"];
const resourceLinks = ["DOCS", "COMPONENTS", "COMMUNITY"];

export default function Footer() {
  return (
    <footer className="flex flex-col w-full bg-[#050505]">
      {/* Top */}
      <div className="flex flex-col md:flex-row gap-12 md:gap-[80px] px-6 md:px-[120px] py-12 md:py-[64px]">
        {/* Brand */}
        <div className="flex flex-col gap-6 md:w-[280px] md:shrink-0">
          <div className="flex items-center gap-[12px]">
            <div className="w-[32px] h-[32px] bg-[var(--accent)] shrink-0" />
            <span className="font-grotesk text-[16px] font-bold text-[var(--accent)] tracking-[3px]">
              BestSearch
            </span>
          </div>
          <p className="font-ibm-mono text-[11px] text-[var(--foreground)]/80 tracking-[1px] leading-[1.6] max-w-[260px]">
            THE COMPLETE GEO PLATFORM FOR MODERN MARKETERS. TRACK, ANALYZE, OPTIMIZE AI PRESENCE.
          </p>
          <div className="flex gap-[12px]">
            {[{ label: "X" }, { label: "GH" }, { label: "LI" }].map((s) => (
              <button
                key={s.label}
                className="flex items-center justify-center w-[36px] h-[36px] bg-[#111111] border border-[var(--border)] hover:border-[var(--foreground)]/50 transition-colors"
              >
                <span className="font-grotesk text-[10px] font-bold text-[var(--foreground)]">
                  {s.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-3 md:flex md:flex-1 gap-8 md:gap-[80px]">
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
                  href="#"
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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full px-6 md:px-[120px] py-4 md:h-[56px] border-t border-t-[#1D1D1D] gap-3 sm:gap-0">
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
    </footer>
  );
}
