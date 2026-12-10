"use client";

import React, { useState } from "react";
import { LayoutGrid, MousePointerClick } from "lucide-react";
import { SlidingTabs } from "./sliding-tabs";

type SectionKey = "hero" | "about" | "projects" | "experience" | "contact";

const SECTION_OPTIONS = [
  { value: "hero", label: "Hero" },
  { value: "about", label: "About" },
  { value: "projects", label: "Projects" },
  { value: "experience", label: "Experience" },
  { value: "contact", label: "Contact" },
] as const;

const FLOATING_TAGS = [
  "Hero",
  "About & Bio",
  "Skills Grid",
  "Projects Bento",
  "Experience Timeline",
  "Education",
  "GitHub Heatmap",
  "Resume Link",
  "Socials",
  "Contact Banner",
  "Light / Dark Theme",
  "Auto-collapse Empty",
];

const SECTION_DETAILS: Record<
  SectionKey,
  {
    variants: string[];
    title: string;
    description: string;
    wireframe: React.ReactNode;
  }
> = {
  hero: {
    variants: ["Centered", "Split Photo", "Minimal Editorial"],
    title: "Hero Section",
    description:
      "Lead with your name, role, availability status, and one clear link—zero clutter above the fold.",
    wireframe: (
      <div className="space-y-3 text-center py-4">
        <span className="inline-block rounded-full bg-[var(--color-brand-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-brand-accent-text)]">
          Available for Summer Internships
        </span>
        <p className="text-[22px] font-bold tracking-[-0.02em] text-[var(--color-text-heading)]">
          Hi, I’m Priya Sharma.
        </p>
        <p className="mx-auto max-w-[360px] text-[13px] text-[var(--color-text-muted)]">
          Full-stack developer focused on crisp interfaces and reliable backend systems.
        </p>
        <div className="flex justify-center gap-2 pt-1">
          <span className="rounded-md bg-[var(--color-cta-solid)] px-3 py-1.5 text-[12px] font-semibold text-white">
            View Projects
          </span>
          <span className="rounded-md border border-[var(--color-border-subtle)] px-3 py-1.5 text-[12px] font-medium text-[var(--color-text-primary)]">
            Resume PDF
          </span>
        </div>
      </div>
    ),
  },
  about: {
    variants: ["Bio Card", "Two-Column", "Skills Grid"],
    title: "About & Skills",
    description:
      "Guided writing prompts help you introduce your background and highlight your stack clearly.",
    wireframe: (
      <div className="grid gap-4 py-2 sm:grid-cols-2">
        <div className="space-y-1.5">
          <p className="text-[12px] font-semibold text-[var(--color-text-heading)]">Background</p>
          <p className="text-[13px] leading-[1.5] text-[var(--color-text-muted)]">
            Final-year CS student obsessed with developer ergonomics, fast web apps, and shipping open-source tools.
          </p>
        </div>
        <div className="space-y-2">
          <p className="text-[12px] font-semibold text-[var(--color-text-heading)]">Core Stack</p>
          <div className="flex flex-wrap gap-1.5">
            {["React", "Next.js", "TypeScript", "FastAPI", "PostgreSQL", "Tailwind"].map((s) => (
              <span
                key={s}
                className="rounded-md bg-[var(--color-bg-subtle)] px-2 py-1 text-[12px] font-medium text-[var(--color-text-primary)]"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  projects: {
    variants: ["Cards Grid", "Featured List", "Bento"],
    title: "Projects Showcase",
    description:
      "Show live demos, GitHub repos, and crisp impact bullets instead of walls of text.",
    wireframe: (
      <div className="grid gap-3 py-1 sm:grid-cols-2">
        {[
          { name: "MetricFlow", stack: "Next.js · FastAPI", note: "Latency dashboard for indie APIs" },
          { name: "ClipDeck", stack: "TypeScript · R2", note: "Instant code snippet sharing tool" },
        ].map((p) => (
          <div key={p.name} className="rounded-lg border border-[var(--color-border-subtle)] bg-[var(--illus-surface)] p-3">
            <p className="text-[14px] font-semibold text-[var(--color-text-heading)]">{p.name}</p>
            <p className="mt-0.5 text-[11px] font-medium text-[var(--color-brand-accent-text)]">
              {p.stack}
            </p>
            <p className="mt-1.5 text-[12.5px] text-[var(--color-text-muted)]">{p.note}</p>
          </div>
        ))}
      </div>
    ),
  },
  experience: {
    variants: ["Timeline", "Compact List"],
    title: "Experience & Education",
    description:
      "Clean chronological layout that recruiters can scan in under five seconds on mobile.",
    wireframe: (
      <div className="space-y-3 py-1">
        {[
          { role: "SWE Intern · Razorpay", date: "May 2025 – Aug 2025", detail: "Reduced checkout webhook retry latency by 32%." },
          { role: "B.Tech CS · COEP Pune", date: "2022 – 2026", detail: "Dean’s List · Lead Organizer, Annual Hackathon." },
        ].map((e) => (
          <div key={e.role} className="flex items-start gap-3">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[var(--color-brand-accent)]" />
            <div>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-[13.5px] font-semibold text-[var(--color-text-heading)]">{e.role}</span>
                <span className="text-[11.5px] text-[var(--color-text-muted)] tabular-nums">{e.date}</span>
              </div>
              <p className="mt-0.5 text-[12.5px] text-[var(--color-text-muted)]">{e.detail}</p>
            </div>
          </div>
        ))}
      </div>
    ),
  },
  contact: {
    variants: ["Social Links", "Minimal Footer", "CTA Banner"],
    title: "Contact & Links",
    description:
      "Make it effortless for recruiters and founders to email you or jump to your GitHub and LinkedIn.",
    wireframe: (
      <div className="flex flex-col items-start justify-between gap-3 rounded-lg bg-[var(--color-bg-subtle)] p-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[14px] font-semibold text-[var(--color-text-heading)]">Want to work together?</p>
          <p className="text-[12.5px] text-[var(--color-text-muted)]">
            Always happy to chat about full-stack roles and collaborations.
          </p>
        </div>
        <span className="rounded-md bg-[var(--color-text-heading)] px-3 py-1.5 text-[12px] font-semibold text-[var(--color-bg-page)]">
          hello@priya.dev
        </span>
      </div>
    ),
  },
};

export function SectionShowcase() {
  const [activeSection, setActiveSection] = useState<SectionKey>("projects");
  const current = SECTION_DETAILS[activeSection];

  return (
    <div className="bp-card overflow-hidden p-8">
      <div className="max-w-[540px]">
        <MousePointerClick
          className="h-5 w-5 text-[var(--color-brand-accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <h3 className="mt-3 text-[18px] font-extrabold leading-[1.15] text-[var(--color-text-heading)]">
          Build any portfolio in seconds
        </h3>
        <p className="mt-2 text-[16px] leading-[1.5] text-[var(--color-text-primary)] text-pretty">
          Pick the sections you need and swap between curated component variants—every block snaps into a balanced, responsive layout automatically.
        </p>
      </div>

      {/* Layered Tag Cloud + Interactive Section Mockup Window */}
      <div className="relative mt-8 pt-2">
        {/* Subtle floating section pill backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none mb-5 flex flex-wrap gap-2 opacity-65 select-none"
        >
          {FLOATING_TAGS.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-md border border-[var(--color-border-hairline)] bg-[var(--color-bg-subtle)] px-2.5 py-1 text-[12px] font-medium text-[var(--color-text-muted)]"
            >
              <LayoutGrid className="h-3 w-3 text-[var(--color-brand-accent)]/75" />
              {tag}
            </span>
          ))}
        </div>

        {/* Interactive macOS Window */}
        <div className="bp-browser overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-hairline)] bg-[var(--color-chrome-bg)] px-4 py-2.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-chrome-dot)]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-chrome-dot)]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-chrome-dot)]" />
            </div>

            <div className="overflow-x-auto">
              <SlidingTabs
                options={SECTION_OPTIONS}
                value={activeSection}
                onChange={setActiveSection}
                ariaLabel="Inspect portfolio sections"
              />
            </div>
          </div>

          <div className="p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-hairline)] pb-3">
              <div>
                <p className="text-[14px] font-semibold text-[var(--color-text-heading)]">{current.title}</p>
                <p className="text-[13px] text-[var(--color-text-muted)]">
                  {current.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {current.variants.map((variant, index) => (
                  <span
                    key={variant}
                    className={
                      index === 0
                        ? "rounded-full bg-[var(--color-brand-tint)] px-2.5 py-0.5 text-[11.5px] font-semibold text-[var(--color-brand-accent-text)]"
                        : "rounded-full bg-[var(--color-bg-subtle)] px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--color-text-muted)]"
                    }
                  >
                    {variant}
                  </span>
                ))}
              </div>
            </div>

            {current.wireframe}
          </div>
        </div>
      </div>
    </div>
  );
}
