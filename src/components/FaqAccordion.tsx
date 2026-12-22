"use client";
import { useState } from "react";

export default function FaqAccordion({ items }: { items: [string, string][] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="grid gap-2.5">
      {items.map(([q, a], i) => {
        const isOpen = openIndex === i;
        return (
          <div
            key={q}
            className={`faq-item overflow-hidden ${isOpen ? "faq-item-open" : ""}`}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${i}`}
              onClick={() => setOpenIndex(isOpen ? null : i)}
              className="group flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left font-bold text-navy transition-colors duration-200 hover:bg-slate-50/70 active:scale-[.997] sm:px-5"
            >
              <span
                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
                  isOpen
                    ? "bg-orange/15 text-[#b84a07] scale-105"
                    : "bg-navy/5 text-navy/70 group-hover:bg-orange/10 group-hover:text-[#b84a07]"
                }`}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex-1 text-[0.95rem] leading-snug transition-colors duration-200 group-hover:text-[#0b2545] sm:text-base">
                {q}
              </span>
              <span
                aria-hidden="true"
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
                  isOpen
                    ? "rotate-45 bg-[#b84a07] text-white shadow-sm"
                    : "bg-orange/10 text-[#b84a07] group-hover:scale-105 group-hover:bg-orange/20"
                }`}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                >
                  <path d="M8 3.25v9.5M3.25 8h9.5" />
                </svg>
              </span>
            </button>

            <div
              id={`faq-panel-${i}`}
              role="region"
              aria-hidden={!isOpen}
              className={`faq-panel ${isOpen ? "faq-panel-open" : ""}`}
            >
              <div className="overflow-hidden">
                <div
                  className={`border-t border-orange/15 bg-orange/[.025] px-4 pb-4 pt-3 transition-all duration-300 ease-[cubic-bezier(.22,1,.36,1)] sm:px-5 ${
                    isOpen ? "translate-y-0 opacity-100" : "-translate-y-1.5 opacity-0"
                  }`}
                >
                  <p className="pl-10 text-sm leading-relaxed text-gray-700 sm:text-[0.95rem]">{a}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
