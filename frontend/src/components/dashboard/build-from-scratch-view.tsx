"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Moon,
  Sun,
} from "lucide-react";
import { BlueprintWireframeCard } from "@/components/dashboard/blueprint-wireframe-card";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { LiveBlueprintPreview } from "@/components/dashboard/live-blueprint-preview";
import { SectionMicroSvg } from "@/components/dashboard/section-micro-svgs";
import { ApiError } from "@/lib/api";
import {
  PERSONA_PRESETS,
  generateArchitectures,
  type PortfolioGoal,
} from "@/lib/architecture-generator";
import type { ArchitectureId, SectionType, ThemeMode } from "@/types/portfolio";

const ALL_SECTIONS: ReadonlyArray<{ type: SectionType; label: string }> = [
  { type: "header", label: "Header" },
  { type: "hero", label: "Hero" },
  { type: "projects", label: "Projects" },
  { type: "experience", label: "Experience" },
  { type: "activity", label: "GitHub activity" },
  { type: "oss", label: "Open source" },
  { type: "skills", label: "Tech stack" },
  { type: "blogs", label: "Writing" },
  { type: "education", label: "Education" },
  { type: "achievements", label: "Achievements" },
  { type: "contact", label: "Contact" },
  { type: "footer", label: "Footer" },
];

const ROLE_LABELS: Record<string, string> = {
  engineer: "Engineer",
  student: "Student",
  "oss-builder": "Open source",
  minimalist: "Minimal",
};

function QuietToggleChip({
  type,
  label,
  checked,
  onToggle,
  onHover,
}: {
  type: SectionType;
  label: string;
  checked: boolean;
  onToggle: () => void;
  onHover: (hovered: boolean) => void;
}) {
  return (
    <label
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      className={`group inline-flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-[9px] border px-3 py-2 text-[13px] transition-[transform,border-color,background-color,color,box-shadow] duration-150 ease-[var(--ease-out-ui)] active:scale-[0.97] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-text-heading)] ${
        checked
          ? "border-[var(--color-text-heading)]/55 bg-[var(--dash-card-bg)] font-medium text-[var(--color-text-heading)] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
          : "border-[var(--color-border-hairline)] bg-transparent font-normal text-[var(--color-text-muted)] hover:border-[var(--ed-border-strong)] hover:bg-[var(--dash-card-bg)]/40 hover:text-[var(--color-text-heading)]"
      }`}
    >
      <input
        type="checkbox"
        name="sections"
        value={type}
        checked={checked}
        onChange={onToggle}
        className="sr-only"
      />
      <span className="flex min-w-0 items-center gap-2.5">
        <SectionMicroSvg
          type={type}
          active={checked}
          className={`h-4 w-4 shrink-0 transition-colors duration-150 ${
            checked
              ? "text-[var(--color-text-heading)]"
              : "text-[var(--color-text-muted)] group-hover:text-[var(--color-text-secondary)]"
          }`}
        />
        <span className="truncate">{label}</span>
      </span>
      <Check
        className={`h-3.5 w-3.5 shrink-0 transition-[opacity,transform] duration-150 ${
          checked ? "scale-100 opacity-100" : "scale-75 opacity-0"
        }`}
        strokeWidth={2}
        aria-hidden="true"
      />
    </label>
  );
}

export function BuildFromScratchView() {
  const router = useRouter();
  const { user, handleCreatePortfolio } = useDashboard();

  const [step, setStep] = useState<1 | 2>(1);
  const [selectedSections, setSelectedSections] = useState<SectionType[]>(
    () => [...PERSONA_PRESETS[0].sections]
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(
    "engineer"
  );
  const [goal, setGoal] = useState<PortfolioGoal>("proof");

  const [selectedArchId, setSelectedArchId] = useState<
    Exclude<ArchitectureId, "custom">
  >("open-builder");
  const [title, setTitle] = useState(() => {
    const baseName = user.display_name?.trim() || user.username;
    return `${baseName} Portfolio`;
  });
  const [themeMode, setThemeMode] = useState<ThemeMode>("dark");
  const [hoveredSection, setHoveredSection] = useState<SectionType | null>(null);

  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const step1HeadingRef = useRef<HTMLHeadingElement>(null);
  const step2HeadingRef = useRef<HTMLHeadingElement>(null);
  const step1ErrorRef = useRef<HTMLDivElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const hasNavigatedRef = useRef(false);

  const selectedSet = useMemo(
    () => new Set<SectionType>(selectedSections),
    [selectedSections]
  );

  const blueprints = useMemo(
    () =>
      generateArchitectures({
        selectedSections,
        goal,
      }),
    [selectedSections, goal]
  );

  useEffect(() => {
    if (!hasNavigatedRef.current) return;
    if (step === 1) step1HeadingRef.current?.focus();
    else step2HeadingRef.current?.focus();
  }, [step]);

  const toggleSection = (type: SectionType) => {
    setActivePresetId(null);
    setStep1Error(null);
    setSelectedSections((prev) =>
      prev.includes(type) ? prev.filter((item) => item !== type) : [...prev, type]
    );
  };

  const applyPersonaPreset = (presetId: string) => {
    const preset = PERSONA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setSelectedSections([...preset.sections]);
    setGoal(preset.goal);
    setStep1Error(null);
    if (preset.goal === "career") setSelectedArchId("clean-career");
    else if (preset.goal === "minimal") setSelectedArchId("editorial-rails");
    else setSelectedArchId("open-builder");
  };

  const handleAdvanceToStep2 = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (selectedSections.length < 2) {
      setStep1Error("Select at least 2 sections to continue.");
      requestAnimationFrame(() => step1ErrorRef.current?.focus());
      return;
    }
    setStep1Error(null);
    setSubmitError(null);
    hasNavigatedRef.current = true;
    setStep(2);
  };

  const goBackToStep1 = () => {
    setSubmitError(null);
    hasNavigatedRef.current = true;
    setStep(1);
  };

  const handleCreate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSubmitError(null);

    const cleanedTitle = title.trim();
    if (!cleanedTitle) {
      setSubmitError("Enter a title for your portfolio.");
      titleInputRef.current?.focus();
      return;
    }

    const blueprint =
      blueprints.find((bp) => bp.id === selectedArchId) ?? blueprints[0];
    if (!blueprint) return;

    setSubmitting(true);
    try {
      const draftDoc = blueprint.buildEmptyDocument({
        title: cleanedTitle,
        mode: themeMode,
        accentColor: "#6366f1",
        brandLabel: user.display_name || user.username,
      });

      const created = await handleCreatePortfolio({
        title: cleanedTitle,
        theme_mode: themeMode,
        accent_color: "#6366f1",
        theme_preset: blueprint.id,
        draft_content: draftDoc as unknown as Record<string, unknown>,
      });

      router.push(`/editor/${created.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.detail);
      } else {
        setSubmitError(
          "Unable to create your portfolio. Check your connection and try again."
        );
      }
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      {/* Whisper-quiet Top Bar — Brand Anchor + Zero Competing Primary CTAs */}
      <header className="flex h-13 shrink-0 items-center justify-between border-b border-[var(--color-border-hairline)] px-5 sm:px-7">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-md py-1 text-[13px] font-medium text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text-heading)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-heading)]"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Dashboard</span>
          </Link>
          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-[var(--color-border-hairline)] sm:inline-block"
          />
          <span className="hidden items-baseline gap-0.5 font-[family-name:var(--font-wordmark)] text-[15px] font-extrabold tracking-[-0.03em] text-[var(--color-text-heading)] sm:inline-flex">
            <span>bragpage</span>
            <span className="text-[var(--color-brand-accent)]">*</span>
          </span>
        </div>

        <nav aria-label="Setup progress" className="text-[12.5px]">
          <ol className="flex items-center gap-2">
            <li>
              <button
                type="button"
                onClick={step === 2 ? goBackToStep1 : undefined}
                aria-current={step === 1 ? "step" : undefined}
                className={
                  step === 1
                    ? "font-medium text-[var(--color-text-heading)]"
                    : "text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text-heading)]"
                }
              >
                1. Sections
              </button>
            </li>
            <li aria-hidden="true" className="text-[var(--color-text-muted)]/50">
              /
            </li>
            <li>
              <button
                type="button"
                onClick={step === 1 ? () => handleAdvanceToStep2() : undefined}
                aria-current={step === 2 ? "step" : undefined}
                className={
                  step === 2
                    ? "font-medium text-[var(--color-text-heading)]"
                    : "text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text-heading)]"
                }
              >
                2. Layout
              </button>
            </li>
          </ol>
        </nav>

        <button
          type="button"
          onClick={() =>
            setThemeMode((m) => (m === "dark" ? "light" : "dark"))
          }
          aria-label={
            themeMode === "dark"
              ? "Switch preview to light mode"
              : "Switch preview to dark mode"
          }
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-heading)]"
        >
          {themeMode === "dark" ? (
            <Sun className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </header>

      {/* ==================================================================== */}
      {/*  STEP 1: True 50/50 Minimal Split Screen                             */}
      {/* ==================================================================== */}
      {step === 1 && (
        <main className="grid flex-1 grid-cols-1 lg:grid-cols-2">
          {/* Left Half: Clean Solid Background, Calm Monochrome Controls */}
          <div className="flex items-center justify-center px-6 py-8 sm:px-10">
            <form
              onSubmit={handleAdvanceToStep2}
              aria-labelledby="step1-heading"
              className="w-full max-w-[420px] space-y-6"
            >
              <div className="space-y-1.5">
                <h1
                  id="step1-heading"
                  ref={step1HeadingRef}
                  tabIndex={-1}
                  className="text-[24px] font-semibold leading-[1.2] tracking-[-0.025em] text-[var(--color-text-heading)] outline-none"
                >
                  Pick your sections
                </h1>
                <p className="text-[14px] leading-[1.55] text-[var(--color-text-muted)]">
                  Start with a preset or toggle what you want to include.
                </p>
              </div>

              {step1Error && (
                <div
                  ref={step1ErrorRef}
                  tabIndex={-1}
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-[var(--color-error-border)]/40 bg-[var(--color-error-tint)] px-3 py-2 text-[13px] text-[var(--color-error-text)] outline-none"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{step1Error}</span>
                </div>
              )}

              {/* Quiet Text Role Tabs (Zero Chunky Borders) */}
              <div
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--color-border-hairline)] pb-3"
                role="group"
                aria-label="Role presets"
              >
                {PERSONA_PRESETS.map((preset) => {
                  const active = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPersonaPreset(preset.id)}
                      aria-pressed={active}
                      className={`relative pb-1 text-[13px] transition-colors ${
                        active
                          ? "font-medium text-[var(--color-text-heading)] after:absolute after:inset-x-0 after:-bottom-[13px] after:h-[1.5px] after:bg-[var(--color-text-heading)] after:content-['']"
                          : "text-[var(--color-text-muted)] hover:text-[var(--color-text-heading)]"
                      }`}
                    >
                      {ROLE_LABELS[preset.id] ?? preset.label}
                    </button>
                  );
                })}
              </div>

              {/* Unified Monochrome Section Toggle Grid */}
              <fieldset>
                <legend className="sr-only">Portfolio sections</legend>
                <div className="grid grid-cols-2 gap-2">
                  {ALL_SECTIONS.map((item) => (
                    <QuietToggleChip
                      key={item.type}
                      type={item.type}
                      label={item.label}
                      checked={selectedSet.has(item.type)}
                      onToggle={() => toggleSection(item.type)}
                      onHover={(hovered) =>
                        setHoveredSection(hovered ? item.type : null)
                      }
                    />
                  ))}
                </div>
              </fieldset>

              {/* Single Primary Action */}
              <div className="flex items-center justify-between gap-4 pt-2">
                <span className="text-[12.5px] tabular-nums text-[var(--color-text-muted)]">
                  {selectedSections.length} selected
                </span>

                <button
                  type="submit"
                  enterKeyHint="next"
                  className="group inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--color-text-heading)] px-4 py-2 text-[13.5px] font-medium text-[var(--color-bg-page)] transition-[opacity,transform] duration-150 ease-[var(--ease-out-ui)] hover:opacity-90 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-heading)]"
                >
                  <span>Continue</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </form>
          </div>

          {/* Right Half: Architectural CAD Blueprint Preview */}
          <div className="border-t border-[var(--color-border-hairline)] bg-[var(--dash-sidebar-bg)] lg:border-s lg:border-t-0">
            <LiveBlueprintPreview
              blueprints={blueprints}
              activeArchId={selectedArchId}
              onSelectArch={setSelectedArchId}
              themeMode={themeMode}
              highlightedSection={hoveredSection}
              onRemoveSection={(type) => {
                if (selectedSections.length <= 2) return;
                toggleSection(type);
              }}
            />
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/*  STEP 2: Calm Side-by-Side Architecture Comparison                   */}
      {/* ==================================================================== */}
      {step === 2 && (
        <main className="mx-auto flex w-full max-w-[1000px] flex-1 items-center px-6 py-10 sm:px-8">
          <form
            onSubmit={handleCreate}
            aria-labelledby="step2-heading"
            className="w-full space-y-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <h1
                  id="step2-heading"
                  ref={step2HeadingRef}
                  tabIndex={-1}
                  className="text-[24px] font-semibold leading-[1.2] tracking-[-0.025em] text-[var(--color-text-heading)] outline-none"
                >
                  Choose a layout
                </h1>
                <p className="text-[14px] text-[var(--color-text-muted)]">
                  Same {selectedSections.length} sections, three single-column
                  structures.
                </p>
              </div>

              <button
                type="button"
                onClick={goBackToStep1}
                className="text-[13px] font-medium text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text-heading)]"
              >
                Edit sections
              </button>
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[var(--color-error-border)]/40 bg-[var(--color-error-tint)] px-3 py-2 text-[13px] text-[var(--color-error-text)]"
              >
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{submitError}</span>
              </div>
            )}

            <fieldset>
              <legend className="sr-only">Starting layout</legend>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {blueprints.map((blueprint) => (
                  <BlueprintWireframeCard
                    key={blueprint.id}
                    blueprint={blueprint}
                    selected={selectedArchId === blueprint.id}
                    onSelect={() => setSelectedArchId(blueprint.id)}
                    themeMode={themeMode}
                  />
                ))}
              </div>
            </fieldset>

            {/* Minimal Bottom Row — No Heavy Box Wrapper */}
            <div className="flex flex-col gap-4 border-t border-[var(--color-border-hairline)] pt-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full sm:max-w-[320px]">
                <label
                  htmlFor="scratch-portfolio-title"
                  className="mb-1.5 block text-[12px] font-medium text-[var(--color-text-muted)]"
                >
                  Portfolio title
                </label>
                <input
                  ref={titleInputRef}
                  id="scratch-portfolio-title"
                  name="title"
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (submitError) setSubmitError(null);
                  }}
                  placeholder="Sarthak Portfolio"
                  className="bp-input text-[16px] sm:text-[13.5px]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                enterKeyHint="done"
                className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--color-text-heading)] px-5 py-2 text-[13.5px] font-medium text-[var(--color-bg-page)] transition-[opacity,transform] duration-150 ease-[var(--ease-out-ui)] hover:opacity-90 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-text-heading)]"
              >
                {submitting ? (
                  <>
                    <Loader2
                      className="h-4 w-4 shrink-0 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Creating…</span>
                  </>
                ) : (
                  <>
                    <span>Open in Studio</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                  </>
                )}
              </button>
            </div>
          </form>
        </main>
      )}
    </div>
  );
}
