"use client";

import { useEffect, useState } from "react";

type TocItem = { href: string; label: string };

export default function TocSidebar({ toc }: { toc: TocItem[] }) {
  const [active, setActive] = useState(toc[0]?.href ?? "");

  useEffect(() => {
    const ids = toc.map((t) => t.href.replace("#", ""));
    const observers: IntersectionObserver[] = [];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(`#${id}`);
        },
        { rootMargin: "-35% 0px -60% 0px" }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [toc]);

  return (
    <aside className="hidden lg:block w-[220px] shrink-0">
      <div className="sticky top-[80px] flex flex-col gap-1 border-l border-[var(--border)]">
        <span className="font-grotesk text-[13px] font-bold text-[var(--foreground)] tracking-[0.5px] mb-2 pl-4">
          On this page
        </span>
        {toc.map((t) => {
          const isActive = active === t.href;
          return (
            <a
              key={t.href}
              href={t.href}
              className={`font-ibm-mono text-[13px] py-1.5 pl-4 -ml-px border-l-2 transition-colors ${
                isActive
                  ? "text-[var(--foreground)] font-bold border-[var(--accent)]"
                  : "text-[var(--muted-foreground)] border-transparent hover:text-[var(--foreground)] hover:border-[var(--border)]"
              }`}
            >
              {t.label}
            </a>
          );
        })}
      </div>
    </aside>
  );
}
