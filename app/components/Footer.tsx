const productLinks = ["FEATURES", "PRICING", "CHANGELOG", "ROADMAP"];
const companyLinks = ["ABOUT", "BLOG", "CAREERS"];
const resourceLinks = ["DOCS", "COMPONENTS", "COMMUNITY"];

export default function Footer() {
  return (
    <footer className="flex flex-col w-full bg-[var(--background)]">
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
            {/* X (Twitter) */}
            <a href="#" className="flex items-center justify-center w-[36px] h-[36px] bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--foreground)]/50 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-[var(--foreground)]">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.742l7.738-8.835L1.254 2.25H8.08l4.259 5.63zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
            {/* GitHub */}
            <a href="#" className="flex items-center justify-center w-[36px] h-[36px] bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--foreground)]/50 transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="text-[var(--foreground)]">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
            </a>
            {/* LinkedIn */}
            <a href="#" className="flex items-center justify-center w-[36px] h-[36px] bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--foreground)]/50 transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-[var(--foreground)]">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
            </a>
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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full px-6 md:px-[120px] py-4 md:h-[56px] border-t border-t-[var(--border)] gap-3 sm:gap-0">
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
