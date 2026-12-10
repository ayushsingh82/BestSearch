const stats = [
    { value: "5", label: "AI ENGINES", border: true },
    { value: "15", label: "INTENT VARIATIONS / SCAN", border: true },
    { value: "3", label: "FREE SCANS / MONTH", border: true },
    { value: "$0", label: "TO START", border: false },
  ];
  
  export default function Stats() {
    return (
      <section className="flex flex-col w-full bg-background lb-frame">
        <span className="font-ibm-mono text-[12px] font-bold text-[var(--foreground)] tracking-[3px]">
          [03] // BY THE NUMBERS — BESTSEARCH
        </span>
        <div className="h-8 md:h-[32px]" />
        <div className="grid grid-cols-2 md:flex w-full lb-box">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className={`flex flex-col gap-2 items-center justify-center py-6 md:py-0 md:h-[160px] md:flex-1
                ${stat.border ? "md:border-r md:border-r-[var(--border)]" : ""}
                md:px-[24px]
                ${i % 2 === 0 ? "border-r border-r-[var(--border)] pr-4 md:border-r-0 md:pr-0" : "pl-4 md:pl-0"}
                ${i >= 2 ? "border-t border-t-[var(--border)] pt-4 md:border-t-0 md:pt-0" : ""}
              `}
            >
              <span className="font-grotesk text-[40px] md:text-[64px] font-bold text-[var(--foreground)] tracking-[-2px] leading-none">
                {stat.value}
              </span>
              <span className="font-ibm-mono text-[10px] md:text-[12px] font-bold text-[var(--foreground)]/80 tracking-[2px]">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </section>
    );
  }
  