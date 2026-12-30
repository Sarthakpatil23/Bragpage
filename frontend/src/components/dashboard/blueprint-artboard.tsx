"use client";

import React from "react";
import { X } from "lucide-react";
import { SectionMicroSvg } from "@/components/dashboard/section-micro-svgs";
import { SECTION_REGISTRY } from "@/components/portfolio/registry";
import type { GeneratedBlueprint } from "@/lib/architecture-generator";
import type { ArchitectureId, SectionType, ThemeMode } from "@/types/portfolio";

type ArchVariant = Exclude<ArchitectureId, "custom">;

/**
 * Pure geometric schematic artwork per section type + architecture style.
 * Zero fake copy — communicates real layout geometry and rhythm cleanly.
 */
function SectionBlueprintDiagram({
  type,
  archId,
  compact = false,
}: {
  type: SectionType;
  archId: ArchVariant;
  compact?: boolean;
}) {
  const isEditorial = archId === "editorial-rails";
  const isCareer = archId === "clean-career";

  switch (type) {
    case "header":
      return (
        <div
          aria-hidden="true"
          className={`relative w-full overflow-hidden border border-[var(--bp-border-strong)] ${
            compact ? "h-10 rounded-md" : "h-16 rounded-lg"
          }`}
          style={
            isEditorial
              ? {
                  background:
                    "radial-gradient(ellipse 85% 90% at 50% 45%, var(--bp-surface-elevated) 0%, transparent 100%)",
                  maskImage:
                    "radial-gradient(ellipse 92% 86% at 50% 50%, #000 62%, transparent 100%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 92% 86% at 50% 50%, #000 62%, transparent 100%)",
                }
              : {
                  backgroundColor: "var(--bp-surface)",
                }
          }
        >
          {/* Architectural drafting diagonals + horizon arc */}
          <svg
            viewBox="0 0 320 72"
            preserveAspectRatio="none"
            className="h-full w-full text-[var(--bp-ink-muted)]"
          >
            <line
              x1="0"
              y1="0"
              x2="320"
              y2="72"
              stroke="currentColor"
              strokeWidth="0.75"
              strokeOpacity="0.16"
            />
            <line
              x1="320"
              y1="0"
              x2="0"
              y2="72"
              stroke="currentColor"
              strokeWidth="0.75"
              strokeOpacity="0.16"
            />
            <path
              d="M0 54 Q85 32 165 46 T320 38 L320 72 L0 72 Z"
              fill="currentColor"
              fillOpacity="0.12"
            />
            <circle
              cx="232"
              cy="22"
              r="3.2"
              fill="var(--color-brand-accent)"
              fillOpacity="0.85"
            />
          </svg>
          {!isEditorial && (
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-5"
              style={{
                background:
                  "linear-gradient(to top, var(--bp-bg-column) 0%, transparent 100%)",
              }}
            />
          )}
        </div>
      );

    case "hero":
      return (
        <div aria-hidden="true" className={compact ? "space-y-2" : "space-y-3"}>
          {isEditorial ? (
            /* Aetos-style stacked emblem + serif display block */
            <div className="space-y-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-md border border-[var(--bp-border-strong)] bg-[var(--bp-surface)]">
                <span className="h-2.5 w-2.5 rounded-xs bg-[var(--bp-ink-muted)]/45" />
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-24 rounded-xs bg-[var(--bp-ink-heading)]/75" />
                <span className="h-3 w-14 rounded-xs bg-[var(--bp-ink-muted)]/35" />
              </div>
            </div>
          ) : isCareer ? (
            /* Vedant-style circular avatar + stacked heading & meta */
            <div className="flex items-center gap-3">
              <span className="h-8 w-8 shrink-0 rounded-full border border-[var(--bp-border-strong)] bg-[var(--bp-surface)]" />
              <div className="space-y-1.5">
                <span className="block h-2.5 w-28 rounded-full bg-[var(--bp-ink-heading)]/75" />
                <span className="block h-1.5 w-18 rounded-full bg-[var(--bp-border-strong)]" />
              </div>
            </div>
          ) : (
            /* Vinit-style inline tilted avatar between display bars */
            <div className="flex items-center gap-2">
              <span className="h-3 w-14 rounded-xs bg-[var(--bp-ink-heading)]/75" />
              <span className="h-6 w-6 shrink-0 -rotate-3 rounded-md border border-[var(--bp-border-strong)] bg-[var(--bp-surface)]" />
              <span className="h-3 w-16 rounded-xs bg-[var(--bp-ink-heading)]/75" />
            </div>
          )}

          {/* Prose rhythm bars */}
          <div className="space-y-1.5">
            <div className="h-1.5 w-11/12 rounded-full bg-[var(--bp-border-strong)]/80" />
            <div className="h-1.5 w-4/5 rounded-full bg-[var(--bp-border)]" />
            {!compact && (
              <div className="h-1.5 w-3/5 rounded-full bg-[var(--bp-border)]" />
            )}
          </div>

          {/* Social icon node strip */}
          <div className="flex items-center gap-1.5 pt-0.5">
            {[0, 1, 2, 3].map((dot) => (
              <span
                key={dot}
                className="h-3.5 w-3.5 rounded-md border border-[var(--bp-border-strong)] bg-[var(--bp-surface)]/80"
              />
            ))}
          </div>
        </div>
      );

    case "activity": {
      const cols = compact ? 16 : 24;
      const rows = compact ? 3 : 4;
      const total = cols * rows;
      return (
        <div
          aria-hidden="true"
          className="rounded-lg border border-[var(--bp-border)] bg-[var(--bp-surface)]/55 p-2"
        >
          <div
            className="grid gap-[2px]"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: total }).map((_, i) => {
              const hash = (i * 19 + (i % 7) * 11) % 17;
              const bg =
                hash === 0 || hash === 1
                  ? "var(--gh-4)"
                  : hash === 2 || hash === 3 || hash === 4
                    ? "var(--gh-3)"
                    : hash === 5 || hash === 6
                      ? "var(--gh-2)"
                      : hash === 7
                        ? "var(--gh-1)"
                        : "var(--bp-border)";
              return (
                <span
                  key={i}
                  className="aspect-square rounded-[1.5px]"
                  style={{
                    backgroundColor: bg,
                    opacity: bg === "var(--bp-border)" ? 0.55 : 0.9,
                  }}
                />
              );
            })}
          </div>
        </div>
      );
    }

    case "projects":
      if (isEditorial) {
        /* Aetos-style minimal ruled index rows */
        return (
          <div aria-hidden="true" className="divide-y divide-[var(--bp-border)]">
            {[0, 1, 2].slice(0, compact ? 2 : 3).map((row) => (
              <div
                key={row}
                className="flex items-center justify-between py-1.5"
              >
                <span
                  className="h-1.5 rounded-full bg-[var(--bp-ink-heading)]/55"
                  style={{ width: row === 0 ? "42%" : row === 1 ? "34%" : "48%" }}
                />
                <span className="h-1.5 w-7 rounded-full bg-[var(--bp-border-strong)]" />
              </div>
            ))}
          </div>
        );
      }

      if (isCareer) {
        /* Horizontal featured stack schematics */
        return (
          <div aria-hidden="true" className="space-y-2">
            {[0, 1].slice(0, compact ? 1 : 2).map((row) => (
              <div
                key={row}
                className="flex items-center gap-2.5 rounded-lg border border-[var(--bp-border)] bg-[var(--bp-surface)]/55 p-2"
              >
                <div className="relative h-9 w-14 shrink-0 overflow-hidden rounded border border-[var(--bp-border-strong)] bg-[var(--bp-bg-column)]">
                  <svg viewBox="0 0 56 36" className="h-full w-full text-[var(--bp-ink-muted)]">
                    <line x1="0" y1="0" x2="56" y2="36" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.22" />
                    <line x1="56" y1="0" x2="0" y2="36" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.22" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <span className="block h-2 w-2/5 rounded-full bg-[var(--bp-ink-heading)]/55" />
                  <span className="block h-1.5 w-4/5 rounded-full bg-[var(--bp-border-strong)]" />
                </div>
              </div>
            ))}
          </div>
        );
      }

      /* Open Builder: 2-column visual card blueprints */
      return (
        <div aria-hidden="true" className="grid grid-cols-2 gap-2">
          {[0, 1].map((card) => (
            <div
              key={card}
              className="overflow-hidden rounded-lg border border-[var(--bp-border)] bg-[var(--bp-surface)]/55"
            >
              <div className="relative h-9 border-b border-[var(--bp-border)] bg-[var(--bp-bg-column)]/70">
                <svg viewBox="0 0 120 36" preserveAspectRatio="none" className="h-full w-full text-[var(--bp-ink-muted)]">
                  <line x1="0" y1="0" x2="120" y2="36" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.18" />
                  <line x1="120" y1="0" x2="0" y2="36" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.18" />
                </svg>
              </div>
              <div className="space-y-1.5 p-2">
                <span className="block h-1.5 w-3/5 rounded-full bg-[var(--bp-ink-heading)]/55" />
                <span className="block h-1.5 w-5/6 rounded-full bg-[var(--bp-border)]" />
              </div>
            </div>
          ))}
        </div>
      );

    case "experience":
      if (archId === "open-builder") {
        /* Connected vertical timeline spine */
        return (
          <div
            aria-hidden="true"
            className="space-y-2.5 border-s border-[var(--bp-border-strong)] ps-3"
          >
            {[0, 1].map((node) => (
              <div key={node} className="relative space-y-1">
                <span className="absolute -start-[15.5px] top-0.5 h-2 w-2 rounded-full border border-[var(--bp-ink-heading)] bg-[var(--bp-bg-column)]" />
                <div className="flex items-center justify-between gap-2">
                  <span className="h-1.5 w-24 rounded-full bg-[var(--bp-ink-heading)]/55" />
                  <span className="h-1.5 w-10 rounded-full bg-[var(--bp-border-strong)]" />
                </div>
                <span className="block h-1.5 w-3/4 rounded-full bg-[var(--bp-border)]" />
              </div>
            ))}
          </div>
        );
      }

      /* Accordion rows (Clean Career & Editorial) */
      return (
        <div
          aria-hidden="true"
          className="divide-y divide-[var(--bp-border)] border-y border-[var(--bp-border)]"
        >
          {[0, 1].map((row) => (
            <div key={row} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-full border border-[var(--bp-border-strong)] bg-[var(--bp-surface)]" />
                <span
                  className="h-1.5 rounded-full bg-[var(--bp-ink-heading)]/55"
                  style={{ width: row === 0 ? "88px" : "70px" }}
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-10 rounded-full bg-[var(--bp-border)]" />
                <span className="h-1.5 w-1.5 rotate-45 border-b border-e border-[var(--bp-ink-muted)]" />
              </div>
            </div>
          ))}
        </div>
      );

    case "oss":
      return (
        <div aria-hidden="true" className="divide-y divide-[var(--bp-border)]">
          {[0, 1, 2].slice(0, compact ? 2 : 3).map((row) => (
            <div key={row} className="flex items-center justify-between py-1.5">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded border border-[var(--bp-border-strong)] bg-[var(--bp-surface)]" />
                <span
                  className="h-1.5 rounded-full bg-[var(--bp-ink-heading)]/55"
                  style={{ width: row === 0 ? "76px" : "60px" }}
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-7 rounded-full bg-[var(--bp-border)]" />
                <span className="h-2.5 w-9 rounded-full border border-purple-400/40 bg-purple-400/15" />
              </div>
            </div>
          ))}
        </div>
      );

    case "skills":
      return (
        <div aria-hidden="true" className="flex flex-wrap gap-1.5">
          {[34, 28, 42, 30, 38, 26, 36].slice(0, compact ? 5 : 7).map((w, idx) => (
            <span
              key={idx}
              className="inline-flex h-4.5 items-center gap-1 rounded-md border border-[var(--bp-border)] bg-[var(--bp-surface)]/70 px-1.5"
            >
              <span className="h-2 w-2 rounded-xs bg-[var(--bp-border-strong)]" />
              <span
                className="h-1 rounded-full bg-[var(--bp-ink-muted)]/60"
                style={{ width: `${w}px` }}
              />
            </span>
          ))}
        </div>
      );

    case "blogs":
    case "achievements":
    case "education":
      return (
        <div aria-hidden="true" className="space-y-2">
          {[0, 1].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-3 rounded-md border border-[var(--bp-border)]/70 bg-[var(--bp-surface)]/40 px-2.5 py-1.5"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <span
                  className="block h-1.5 rounded-full bg-[var(--bp-ink-heading)]/55"
                  style={{ width: row === 0 ? "68%" : "52%" }}
                />
                {!compact && (
                  <span className="block h-1 w-4/5 rounded-full bg-[var(--bp-border)]" />
                )}
              </div>
              <span className="h-1.5 w-8 shrink-0 rounded-full bg-[var(--bp-border-strong)]" />
            </div>
          ))}
        </div>
      );

    case "contact":
      return (
        <div
          aria-hidden="true"
          className="flex items-center justify-between gap-3 rounded-lg border border-[var(--bp-border)] bg-[var(--bp-surface)]/55 px-3 py-2.5"
        >
          <div className="space-y-1.5">
            <span className="block h-2 w-20 rounded-full bg-[var(--bp-ink-heading)]/60" />
            <span className="block h-1.5 w-28 rounded-full bg-[var(--bp-border)]" />
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="h-5 w-14 rounded-md bg-[var(--bp-ink-heading)]/80" />
            <span className="h-5 w-10 rounded-md border border-[var(--bp-border-strong)]" />
          </div>
        </div>
      );

    case "footer":
    default:
      return (
        <div
          aria-hidden="true"
          className="flex items-center justify-between border-t border-[var(--bp-border)] pt-2"
        >
          <span className="h-1.5 w-16 rounded-full bg-[var(--bp-border-strong)]" />
          <span className="h-1.5 w-12 rounded-full bg-[var(--bp-border)]" />
        </div>
      );
  }
}

function BlueprintNavigationBar({
  navVariant,
}: {
  navVariant: "top-minimal" | "top-pill" | "floating-dock";
}) {
  if (navVariant === "top-minimal") {
    return (
      <div
        aria-hidden="true"
        className="mb-4 flex items-center justify-between border-b border-[var(--bp-border)]/60 pb-2.5"
      >
        <div className="flex items-center gap-3">
          <span className="h-1.5 w-7 rounded-full bg-[var(--bp-ink-heading)]" />
          <span className="h-1.5 w-7 rounded-full bg-[var(--bp-border-strong)]" />
          <span className="h-1.5 w-7 rounded-full bg-[var(--bp-border-strong)]" />
        </div>
        <span className="h-3 w-3 rounded-full border border-[var(--bp-border-strong)]" />
      </div>
    );
  }

  if (navVariant === "top-pill") {
    return (
      <div aria-hidden="true" className="mb-4 flex justify-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--bp-border-strong)] bg-[var(--bp-surface-elevated)] px-2.5 py-1.5">
          <span className="h-2 w-8 rounded-full bg-[var(--bp-ink-heading)]" />
          <span className="h-1.5 w-6 rounded-full bg-[var(--bp-border-strong)]" />
          <span className="h-1.5 w-6 rounded-full bg-[var(--bp-border-strong)]" />
          <span className="h-2.5 w-px bg-[var(--bp-border)]" />
          <span className="h-2 w-2 rounded-full border border-[var(--bp-border-strong)]" />
        </div>
      </div>
    );
  }

  return null;
}

export interface BlueprintArtboardProps {
  blueprint: GeneratedBlueprint;
  themeMode: ThemeMode;
  highlightedSection?: SectionType | null;
  interactive?: boolean;
  compact?: boolean;
  onRemoveSection?: (type: SectionType) => void;
}

/**
 * Architectural CAD Blueprint representation of a centered-column portfolio.
 * Zero fake copy — displays real column dimensions (680px/740px), margin guides,
 * 01..N index gutter, and bespoke geometric schematics for every selected section.
 */
export function BlueprintArtboard({
  blueprint,
  themeMode,
  highlightedSection = null,
  interactive = false,
  compact = false,
  onRemoveSection,
}: BlueprintArtboardProps) {
  const isRails = blueprint.layout.frameStyle === "rails";
  const colPx = blueprint.layout.columnWidth === "narrow" ? "680px" : "740px";
  const sections = compact
    ? blueprint.orderedContentSections.slice(0, 5)
    : blueprint.orderedContentSections;

  return (
    <div
      className="bp-shell relative min-h-full w-full"
      data-mode={themeMode}
      data-frame={blueprint.layout.frameStyle}
      data-backdrop={blueprint.layout.backdropStyle}
      data-width={blueprint.layout.columnWidth}
    >
      {/* Top Architectural Dimension Callout Bar (Celebrates the centered-column rule) */}
      {!compact && (
        <div
          aria-hidden="true"
          className="flex items-center justify-center border-b border-[var(--bp-border)] px-5 py-2 font-mono text-[10px] tracking-[0.04em] text-[var(--bp-ink-muted)]"
        >
          <div className="flex w-full max-w-[372px] items-center justify-between gap-2">
            <span className="opacity-60">margin</span>
            <div className="flex flex-1 items-center gap-1.5">
              <span className="h-2 w-px bg-[var(--bp-border-strong)]" />
              <span className="h-px flex-1 bg-[var(--bp-border-strong)]" />
              <span className="shrink-0 tabular-nums text-[var(--bp-ink-secondary)]">
                {colPx}
              </span>
              <span className="h-px flex-1 bg-[var(--bp-border-strong)]" />
              <span className="h-2 w-px bg-[var(--bp-border-strong)]" />
            </div>
            <span className="opacity-60">margin</span>
          </div>
        </div>
      )}

      {/* Centered Column With Subtle Left/Right Guide Rails */}
      <div className={`flex min-h-full justify-center ${compact ? "px-4" : "px-8"}`}>
        <div
          className={`relative flex min-h-full w-full flex-col transition-[max-width] duration-200 ease-[var(--ease-out-ui)] ${
            compact
              ? blueprint.layout.columnWidth === "narrow"
                ? "max-w-[205px] px-3 py-3.5"
                : "max-w-[235px] px-3.5 py-3.5"
              : blueprint.layout.columnWidth === "narrow"
                ? "max-w-[316px] px-4 py-5"
                : "max-w-[356px] px-5 py-5"
          } ${
            isRails
              ? "border-x border-[var(--bp-rail)] bg-[var(--bp-bg-column)]"
              : "border-x border-dashed border-[var(--bp-border)]/75 bg-[var(--bp-bg-column)]/35"
          } ${blueprint.navVariant === "floating-dock" ? (compact ? "pb-10" : "pb-16") : ""}`}
        >
          <BlueprintNavigationBar navVariant={blueprint.navVariant} />

          <div className="flex flex-1 flex-col">
            {sections.map((type, idx) => {
              const prevType = idx > 0 ? sections[idx - 1] : null;
              const skipDivider = prevType === "header" && type === "hero";
              const def = SECTION_REGISTRY[type];
              const isHighlighted = highlightedSection === type;
              const indexLabel = String(idx + 1).padStart(2, "0");

              return (
                <React.Fragment key={type}>
                  {idx > 0 &&
                    !skipDivider &&
                    blueprint.layout.dividerStyle === "hatched" && (
                      <div
                        aria-hidden="true"
                        className={`${
                          compact ? "my-2 -mx-3 h-2" : "my-3 -mx-5 h-2.5"
                        } border-y border-dashed border-[var(--bp-border)]`}
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(-45deg, transparent, transparent 4px, var(--bp-hatch) 4px, var(--bp-hatch) 5px)",
                        }}
                      />
                    )}
                  {idx > 0 &&
                    !skipDivider &&
                    blueprint.layout.dividerStyle === "line" && (
                      <div
                        aria-hidden="true"
                        className={`${
                          compact ? "my-2" : "my-3"
                        } h-px w-full bg-[var(--bp-border)]`}
                      />
                    )}
                  {idx > 0 &&
                    !skipDivider &&
                    blueprint.layout.dividerStyle === "space" && (
                      <div
                        aria-hidden="true"
                        className={`${compact ? "h-2.5" : "h-3.5"} shrink-0`}
                      />
                    )}

                  <div
                    className={`bp-slot-enter group relative rounded-lg transition-[background-color,box-shadow] duration-150 ${
                      compact ? "p-1" : "p-2 -mx-2"
                    } ${
                      isHighlighted
                        ? "bg-[var(--bp-surface)]/85 ring-1 ring-[var(--bp-ink-heading)]/55"
                        : interactive
                          ? "hover:bg-[var(--bp-surface)]/45"
                          : ""
                    }`}
                  >
                    {/* Left Margin Architectural Index (01, 02, 03...) */}
                    {!compact && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -start-7 top-2.5 font-mono text-[9.5px] tabular-nums transition-colors duration-150 ${
                          isHighlighted
                            ? "font-semibold text-[var(--bp-ink-heading)]"
                            : "text-[var(--bp-ink-muted)]/60"
                        }`}
                      >
                        {indexLabel}
                      </span>
                    )}

                    {/* Section Schematic Header Tag */}
                    <div
                      className={`flex items-center justify-between gap-2 ${
                        compact ? "mb-1" : "mb-2"
                      }`}
                    >
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        {!compact && (
                          <SectionMicroSvg
                            type={type}
                            active={isHighlighted}
                            className="h-3.5 w-3.5 shrink-0 text-[var(--bp-ink-muted)]"
                          />
                        )}
                        <span
                          className={`truncate font-mono uppercase tracking-[0.06em] ${
                            compact ? "text-[8.5px]" : "text-[10px]"
                          } ${
                            isHighlighted
                              ? "font-semibold text-[var(--bp-ink-heading)]"
                              : "font-medium text-[var(--bp-ink-secondary)]"
                          }`}
                        >
                          {def.shortLabel}
                        </span>
                      </span>

                      {interactive &&
                        onRemoveSection &&
                        blueprint.orderedContentSections.length > 2 && (
                          <button
                            type="button"
                            onClick={() => onRemoveSection(type)}
                            aria-label={`Remove ${def.label}`}
                            className="inline-flex h-4.5 w-4.5 items-center justify-center rounded text-[var(--bp-ink-muted)] opacity-0 transition-[opacity,color,background-color] duration-150 hover:bg-[var(--bp-border)] hover:text-[var(--bp-ink-heading)] focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[var(--bp-ink-heading)] group-hover:opacity-100"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        )}
                    </div>

                    <SectionBlueprintDiagram
                      type={type}
                      archId={blueprint.id}
                      compact={compact}
                    />
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {/* Floating Bottom Dock Blueprint */}
          {blueprint.navVariant === "floating-dock" && (
            <div
              aria-hidden="true"
              className={`pointer-events-none flex justify-center ${
                compact
                  ? "absolute inset-x-0 bottom-2.5 z-10"
                  : "sticky bottom-3 mt-5"
              }`}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--bp-border-strong)] bg-[var(--bp-surface-elevated)]/95 px-3 py-1.5 shadow-md backdrop-blur-xs">
                <span className="h-2 w-2 rounded-full bg-[var(--bp-ink-heading)]" />
                <span className="h-2 w-2 rounded-full bg-[var(--bp-border-strong)]" />
                <span className="h-2 w-2 rounded-full bg-[var(--bp-border-strong)]" />
                <span className="h-2 w-px bg-[var(--bp-border)]" />
                <span className="h-2 w-2 rounded-full border border-[var(--bp-border-strong)]" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
