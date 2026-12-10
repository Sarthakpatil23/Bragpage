"use client";

import React, { useState } from "react";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "free-tier",
    question: "Is Bragpage really free to start?",
    answer:
      "Yes. On the free tier you get 1 full portfolio, access to all templates, all core sections and component variants, and free hosting at your own bragpage/username link.",
  },
  {
    id: "editable-templates",
    question: "If I start from a template, am I locked into its layout?",
    answer:
      "Not at all. Templates are built from the exact same component system as the drag-and-drop builder—you can swap any section variant, reorder blocks, remove sections, or change themes anytime.",
  },
  {
    id: "empty-sections",
    question: "What happens if I don’t have content for every section yet?",
    answer:
      "Empty sections collapse and hide automatically on your published portfolio, so your site always looks clean and intentional—even if you start with just a Hero, About, and two projects.",
  },
  {
    id: "mobile-recruiters",
    question: "Will my portfolio look good when recruiters open it on their phone?",
    answer:
      "Yes. Every component variant is designed mobile-first and tested across narrow viewports so typography, project cards, and contact links stay crisp on phones and laptops alike.",
  },
  {
    id: "github-export",
    question: "Can I export my portfolio to my own GitHub repository?",
    answer:
      "We are designing our component renderer to be standalone and export-ready from day one. Exporting clean code directly to GitHub—along with multiple portfolios—will be part of our upcoming Pro tier.",
  },
  {
    id: "coding-required",
    question: "Do I need to know HTML, CSS, or React to use Bragpage?",
    answer:
      "No coding required. Pick a template or drag in your sections, fill in your story and project links, preview live, and hit Publish.",
  },
];

export function FaqAccordion() {
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set(["free-tier"]));

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="mx-auto mb-32 w-full max-w-[976px] px-6 md:mb-48"
    >
      <h2
        id="faq-heading"
        className="text-[24px] font-bold leading-[1.15] text-[var(--color-text-heading)] sm:text-[36px]"
      >
        Questions &amp; answers
      </h2>

      <div className="mt-8 border-t border-[var(--color-border-hairline)]">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openIds.has(item.id);
          return (
            <div
              key={item.id}
              className="t-acc border-b border-[var(--color-border-hairline)]"
              data-open={isOpen ? "true" : "false"}
            >
              <button
                type="button"
                className="t-acc-head flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-[16px] font-semibold leading-[1.4] text-[var(--color-text-primary)] transition-colors duration-150 hover:text-[var(--color-text-heading)]"
                aria-expanded={isOpen}
                onClick={() => toggleItem(item.id)}
              >
                <span>{item.question}</span>
                <span className="t-acc-chevron shrink-0 text-[var(--color-text-muted)]" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M4 6.5L8 10.5L12 6.5"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>

              <div className="t-acc-panel">
                <div className="t-acc-panel-inner">
                  <p className="max-w-[72ch] pb-5 text-[15.5px] leading-[1.6] text-[var(--color-text-muted)] text-pretty">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
