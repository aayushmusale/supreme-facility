"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** The page's sections, in reading order. Each id matches a <section id> on the Investor page. */
export const investorSections = [
  { id: "ipo", label: "Initial Public Offer" },
  { id: "policies", label: "Policies" },
  { id: "investor-contacts", label: "Investor contacts" },
  { id: "board", label: "Board and committees" },
  { id: "documents", label: "Financials and disclosures" },
  { id: "csr", label: "CSR" },
];

/** The section the reader is in: the last one whose top has scrolled up past the fixed header. */
function useActiveSection() {
  const [active, setActive] = useState("");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = "";
      for (const section of investorSections) {
        const el = document.getElementById(section.id);
        if (el && el.getBoundingClientRect().top <= 180) current = section.id;
      }
      setActive((previous) => (previous === current ? previous : current));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return active;
}

/** Desktop: a sticky "On this page" list beside the content, with the current section marked. */
export function InvestorRail({ contactEmail }: { contactEmail: string }) {
  const active = useActiveSection();
  return (
    <div className="sticky top-28">
      <nav aria-label="On this page">
        <p className="text-sm font-medium text-muted">On this page</p>
        <ol className="mt-3 space-y-1">
          {investorSections.map((section) => {
            const current = active === section.id;
            return (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  aria-current={current ? "location" : undefined}
                  className={cn(
                    "block rounded-lg px-3 py-2 text-[0.95rem] leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600",
                    current ? "bg-brand-50 font-semibold text-brand-700" : "text-muted hover:bg-black/[0.04] hover:text-ink",
                  )}
                >
                  {section.label}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="mt-8 px-3">
        <p className="text-sm font-medium">Investor queries</p>
        <a href={`mailto:${contactEmail}`} className="mt-1 block text-[0.8125rem] break-words text-muted underline-offset-4 hover:text-brand-700 hover:underline">
          {contactEmail}
        </a>
      </div>
    </div>
  );
}

const SHOW_NEAR_TOP_PX = 200;
const MIN_DELTA_PX = 6;

/** Below desktop: a row of jump links under the header. Hides on scroll down, returns on scroll up (like the About page). */
export function InvestorChips() {
  const navRef = useRef<HTMLElement>(null);
  const active = useActiveSection();

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      if (Math.abs(delta) < MIN_DELTA_PX) return;

      const hide = delta > 0 && y > SHOW_NEAR_TOP_PX && !nav.contains(document.activeElement);
      nav.dataset.hidden = hide ? "true" : "false";
      lastY = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <nav
      ref={navRef}
      aria-label="On this page"
      data-hidden="false"
      onFocus={() => {
        if (navRef.current) navRef.current.dataset.hidden = "false";
      }}
      className="sticky top-[5.25rem] z-30 border-b border-line bg-stone/90 backdrop-blur-md transition-transform duration-300 ease-out will-change-transform data-[hidden=true]:-translate-y-[calc(100%+5.25rem)] motion-reduce:transition-none lg:hidden"
    >
      <ul className="container-page flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
        {investorSections.map((section) => {
          const current = active === section.id;
          return (
            <li key={section.id} className="shrink-0">
              <a
                href={`#${section.id}`}
                aria-current={current ? "location" : undefined}
                className={cn(
                  "inline-flex h-10 items-center rounded-full px-4 text-[0.95rem] font-medium transition-colors",
                  current ? "bg-brand-50 text-brand-700" : "text-ink hover:bg-brand-50",
                )}
              >
                {section.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
