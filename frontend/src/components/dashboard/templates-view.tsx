"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  Loader2,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { ThemeToggle } from "@/components/landing/theme-toggle";
import { ThemeMode } from "@/lib/portfolios";
import { useDashboard } from "./dashboard-provider";

type TemplateCategory =
  | "all"
  | "developer"
  | "designer"
  | "student"
  | "professional";

interface TemplateSlot {
  id:
    | "vinit-developer"
    | "editorial-designer"
    | "student-minimal"
    | "executive-brief";
  name: string;
  category: Exclude<TemplateCategory, "all">;
  tagline: string;
  mode: ThemeMode;
  accent: string;
  sections: string[];
  ready?: boolean;
}

const TEMPLATE_SLOTS: TemplateSlot[] = [
  {
    id: "vinit-developer",
    name: "Minimal Developer",
    category: "developer",
    tagline:
      "Single-column engineer portfolio with tilted squircle hero, GitHub/LeetCode heatmap, project cards, timeline, and contact box.",
    mode: "dark",
    accent: "#4338ca",
    sections: ["About", "Activity", "Projects", "Blogs", "Timeline", "Stack"],
    ready: true,
  },
  {
    id: "editorial-designer",
    name: "Editorial Studio",
    category: "designer",
    tagline:
      "Gallery-first visual layout with warm editorial typography and asymmetric case study cards.",
    mode: "light",
    accent: "#ff4d1a",
    sections: ["Hero", "About", "Case Studies", "Contact"],
  },
  {
    id: "student-minimal",
    name: "Campus & Fresher",
    category: "student",
    tagline:
      "Focused single-page portfolio highlighting education, hackathons, projects, and quick links.",
    mode: "light",
    accent: "#059669",
    sections: ["Hero", "Education", "Projects", "Contact"],
  },
  {
    id: "executive-brief",
    name: "Executive Minimal",
    category: "professional",
    tagline:
      "Crisp bio, structured career timeline, and direct booking CTA for senior & leadership roles.",
    mode: "dark",
    accent: "#0284c7",
    sections: ["Hero", "About", "Experience", "Contact"],
  },
];

const CATEGORY_PILLS: Array<{ id: TemplateCategory; label: string }> = [
  { id: "all", label: "All templates" },
  { id: "developer", label: "Developer" },
  { id: "designer", label: "Designer" },
  { id: "student", label: "Student & Fresher" },
  { id: "professional", label: "Professional" },
];

function TemplateMiniPreview({ slot }: { slot: TemplateSlot }) {
  const isDark = slot.mode === "dark";

  if (slot.id === "vinit-developer") {
    const heat = ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"];
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[8px] border border-white/10 bg-[#0a0a0a] p-3 text-[#f5f5f5] shadow-md select-none">
        {/* Mini Navbar */}
        <div className="flex items-center justify-between text-[7.5px] text-neutral-400">
          <div className="flex items-center gap-2">
            <span className="font-medium text-white">Home</span>
            <span>About</span>
            <span>Projects</span>
            <span>Blogs</span>
          </div>
          <span className="h-2.5 w-2.5 rounded-full border border-white/15 bg-white/10" />
        </div>

        {/* Mini Hero */}
        <div className="mt-2.5 flex items-center gap-1.5">
          <span className="text-[11px] font-semibold tracking-tight text-white">
            Hey, I&apos;m
          </span>
          <span className="inline-flex h-4 w-4 -rotate-6 items-center justify-center rounded-[4px] border border-white/15 bg-neutral-800 font-mono text-[6px] font-semibold text-white">
            VP
          </span>
          <span className="text-[11px] font-semibold tracking-tight text-white">
            Vinit
          </span>
        </div>
        <div className="mt-1.5 space-y-1">
          <div className="h-1 w-4/5 rounded-full bg-white/20" />
          <div className="h-1 w-3/5 rounded-full bg-white/12" />
        </div>

        {/* Mini GitHub Activity Strip */}
        <div className="mt-2.5 grid grid-cols-16 gap-[2px]">
          {Array.from({ length: 32 }).map((_, i) => (
            <span
              key={i}
              style={{ backgroundColor: heat[(i * 7 + 2) % heat.length] }}
              className="h-[5px] rounded-[1px]"
            />
          ))}
        </div>

        {/* Mini 2-Col Project Cards */}
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <div className="overflow-hidden rounded-[5px] border border-white/10 bg-[#121216] p-1.5">
            <div className="relative h-6 rounded-[3px] bg-gradient-to-br from-[#1d1d3b] to-[#312e81]">
              <span className="absolute top-0.5 right-0.5 rounded bg-amber-400 px-1 font-mono text-[5px] font-bold text-black">
                OSS
              </span>
            </div>
            <div className="mt-1 h-1 w-2/3 rounded-full bg-white/45" />
            <div className="mt-0.5 h-1 w-4/5 rounded-full bg-white/15" />
          </div>
          <div className="overflow-hidden rounded-[5px] border border-white/10 bg-[#121216] p-1.5">
            <div className="h-6 rounded-[3px] bg-gradient-to-br from-[#0d2820] to-[#065f46]" />
            <div className="mt-1 h-1 w-1/2 rounded-full bg-white/45" />
            <div className="mt-0.5 h-1 w-3/4 rounded-full bg-white/15" />
          </div>
        </div>
      </div>
    );
  }

  if (slot.id === "editorial-designer") {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[8px] border border-black/10 bg-[#faf9f6] p-3 text-[#18181b] shadow-sm select-none">
        <div className="flex items-center justify-between">
          <span className="h-1.5 w-10 rounded-full bg-black/75" />
          <span
            style={{ backgroundColor: slot.accent }}
            className="h-2.5 w-8 rounded-full opacity-90"
          />
        </div>
        <div className="mt-3 space-y-1">
          <div className="h-2.5 w-3/4 rounded bg-black/80" />
          <div className="h-2.5 w-1/2 rounded bg-black/25" />
        </div>
        <div className="mt-3 grid grid-cols-[1.3fr_1fr] gap-2">
          <div className="rounded-[5px] border border-black/10 bg-white p-1.5">
            <div
              style={{ backgroundColor: `${slot.accent}22` }}
              className="h-11 rounded-[3px] border border-dashed border-[#ff4d1a]/35"
            />
            <div className="mt-1.5 h-1.5 w-2/3 rounded-full bg-black/35" />
          </div>
          <div className="space-y-1.5">
            <div className="h-7 rounded-[5px] border border-black/10 bg-white p-1.5">
              <div className="h-full rounded-[2px] bg-black/[0.06]" />
            </div>
            <div className="h-7 rounded-[5px] border border-black/10 bg-white p-1.5">
              <div className="h-full rounded-[2px] bg-black/[0.06]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slot.id === "student-minimal") {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[8px] border border-black/10 bg-[#ffffff] p-3 text-[#18181b] shadow-sm select-none">
        <div className="flex items-center gap-2">
          <span className="h-6 w-6 rounded-full border border-emerald-600/30 bg-emerald-500/15" />
          <div className="space-y-1">
            <div className="h-2 w-20 rounded bg-black/75" />
            <div className="h-1.5 w-28 rounded bg-emerald-600/35" />
          </div>
        </div>
        <div className="mt-3 ml-2 space-y-2 border-l border-black/12 pl-2.5">
          {[0, 1].map((idx) => (
            <div key={idx} className="relative space-y-1">
              <span
                style={{ backgroundColor: slot.accent }}
                className="absolute top-0.5 -left-[13px] h-1.5 w-1.5 rounded-full"
              />
              <div className="h-1.5 w-28 rounded bg-black/55" />
              <div className="h-1 w-36 rounded bg-black/15" />
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="h-3.5 w-10 rounded border border-black/10 bg-black/[0.03]"
            />
          ))}
        </div>
      </div>
    );
  }

  // Executive Minimal
  return (
    <div
      style={{ backgroundColor: isDark ? "#111318" : "#ffffff" }}
      className="relative h-full w-full overflow-hidden rounded-[8px] border border-white/10 p-3 text-white shadow-sm select-none"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1.5">
          <div className="h-2.5 w-24 rounded bg-white/85" />
          <div className="h-1.5 w-36 rounded bg-sky-400/45" />
        </div>
        <span
          style={{ backgroundColor: slot.accent }}
          className="h-4 w-12 rounded-md opacity-85"
        />
      </div>
      <div className="mt-3.5 divide-y divide-white/10">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center justify-between py-1.5">
            <div className="space-y-1">
              <div className="h-1.5 w-24 rounded bg-white/60" />
              <div className="h-1 w-16 rounded bg-white/20" />
            </div>
            <div className="h-1.5 w-10 rounded bg-white/25" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TemplatesView() {
  const router = useRouter();
  const { searchQuery, setSearchQuery, openCreateModal, handleCreatePortfolio } =
    useDashboard();
  const [category, setCategory] = useState<TemplateCategory>("all");
  const [cloningId, setCloningId] = useState<string | null>(null);

  const handleUseTemplate = async (slot: TemplateSlot) => {
    setCloningId(slot.id);
    try {
      const created = await handleCreatePortfolio({
        title: slot.name,
        theme_mode: slot.mode,
        accent_color: slot.accent,
        theme_preset: slot.id,
      });
      router.push(`/editor/${created.id}`);
    } finally {
      setCloningId(null);
    }
  };

  const visibleSlots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TEMPLATE_SLOTS.filter((slot) => {
      if (category !== "all" && slot.category !== category) return false;
      if (!q) return true;
      return (
        slot.name.toLowerCase().includes(q) ||
        slot.tagline.toLowerCase().includes(q) ||
        slot.category.includes(q)
      );
    });
  }, [category, searchQuery]);

  return (
    <div className="flex min-h-full flex-col">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border-hairline)] bg-[var(--dash-canvas-bg)]/90 px-6 py-3.5 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[17px] font-bold tracking-[-0.015em] text-[var(--color-text-heading)]">
            Templates
          </h1>
          <span className="rounded-full bg-[var(--color-brand-tint)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-brand-accent-text)]">
            Curated by Bragpage
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative hidden sm:block">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search templates…"
              aria-label="Search templates"
              className="h-9 w-56 rounded-[9px] border border-[var(--dash-card-border)] bg-[var(--dash-pill-bg)] pr-3 pl-8 text-[13px] text-[var(--color-text-heading)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-cta-solid)] focus:bg-[var(--color-bg-surface)]"
            />
          </div>
          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1280px] flex-1 px-6 py-6">
        {/* Category Pill Bar */}
        <div
          role="group"
          aria-label="Template categories"
          className="mb-7 flex flex-wrap items-center gap-2"
        >
          {CATEGORY_PILLS.map((pill) => {
            const active = category === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setCategory(pill.id)}
                aria-pressed={active}
                className={`h-8 cursor-pointer rounded-lg border px-3 text-[12.5px] font-medium transition-colors ${
                  active
                    ? "border-[var(--color-cta-solid)]/40 bg-[var(--dash-nav-active-bg)] text-[var(--dash-nav-active-text)]"
                    : "border-[var(--dash-pill-border)] bg-[var(--dash-pill-bg)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Section Heading */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-bold text-[var(--color-text-heading)]">
              Ready-made starter templates
            </h2>
            <p className="mt-0.5 text-[13px] text-[var(--color-text-muted)]">
              Pure React + Tailwind templates editable directly on Bragpage&apos;s Figma-style wireframe &amp; content studio.
            </p>
          </div>
        </div>

        {/* Template Showcase Cards Grid */}
        {visibleSlots.length === 0 ? (
          <div className="rounded-[12px] border border-dashed border-[var(--dash-card-border)] px-6 py-12 text-center">
            <p className="text-[14px] text-[var(--color-text-secondary)]">
              No templates match &ldquo;{searchQuery}&rdquo;.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visibleSlots.map((slot) => {
              return (
                <article
                  key={slot.id}
                  className="group flex flex-col overflow-hidden rounded-[12px] border border-[var(--dash-card-border)] bg-[var(--dash-card-bg)] transition-all duration-150 hover:border-[var(--color-cta-solid)]/45 hover:shadow-md"
                >
                  {/* Visual Studio Dot-Grid Preview Stage */}
                  <div
                    style={{
                      backgroundImage:
                        "radial-gradient(var(--ed-canvas-dot) 1px, transparent 1px)",
                      backgroundSize: "14px 14px",
                    }}
                    className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--dash-card-border)] bg-[var(--ed-canvas-bg)] p-3.5"
                  >
                    <div className="h-full w-full transition-transform duration-200 ease-out group-hover:-translate-y-0.5">
                      <TemplateMiniPreview slot={slot} />
                    </div>

                    {/* Ready / Coming Next Pill */}
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/70 px-2.5 py-0.5 text-[10.5px] font-semibold text-white backdrop-blur-xs">
                      {slot.ready ? (
                        <>
                          <CheckCircle2
                            className="h-3 w-3 text-emerald-400"
                            aria-hidden="true"
                          />
                          <span>Ready</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          <span>Coming next</span>
                        </>
                      )}
                    </span>
                  </div>

                  {/* Card Footer */}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[14px] font-semibold text-[var(--color-text-heading)]">
                          {slot.name}
                        </h3>
                        <span className="rounded bg-[var(--dash-pill-bg)] px-1.5 py-0.5 text-[11px] font-medium capitalize text-[var(--color-text-muted)]">
                          {slot.mode}
                        </span>
                      </div>
                      <p className="mt-1 text-[12.5px] leading-[1.45] text-[var(--color-text-secondary)]">
                        {slot.tagline}
                      </p>

                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {slot.sections.map((sec) => (
                          <span
                            key={sec}
                            className="rounded border border-[var(--dash-card-border)] bg-[var(--dash-pill-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--color-text-muted)]"
                          >
                            {sec}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border-hairline)] pt-3">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] text-[var(--color-text-muted)]">
                        <span
                          style={{ backgroundColor: slot.accent }}
                          className="h-2.5 w-2.5 rounded-full"
                          aria-hidden="true"
                        />
                        <span>React + Tailwind</span>
                      </span>

                      {slot.ready ? (
                        <div className="flex items-center gap-1.5">
                          <Link
                            href="/editor/preview"
                            className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--dash-card-border)] bg-[var(--dash-pill-bg)] px-2.5 text-[12px] font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-hover-ghost)]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Preview</span>
                          </Link>
                          <button
                            type="button"
                            disabled={cloningId === slot.id}
                            onClick={() => handleUseTemplate(slot)}
                            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg bg-[var(--color-cta-solid)] px-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-[var(--color-cta-hover)] disabled:opacity-50"
                          >
                            {cloningId === slot.id ? (
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>Use template</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            openCreateModal({
                              title: slot.name,
                              theme_mode: slot.mode,
                              accent_color: slot.accent,
                              theme_preset: slot.id,
                            })
                          }
                          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg bg-[var(--dash-pill-bg)] px-2.5 text-[12px] font-semibold text-[var(--color-text-heading)] transition-colors hover:bg-[var(--color-cta-solid)] hover:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Start draft</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
