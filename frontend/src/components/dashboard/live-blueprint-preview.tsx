"use client";

import React from "react";
import { BlueprintArtboard } from "@/components/dashboard/blueprint-artboard";
import type { GeneratedBlueprint } from "@/lib/architecture-generator";
import type { ArchitectureId, SectionType, ThemeMode } from "@/types/portfolio";

export interface LiveBlueprintPreviewProps {
  blueprints: GeneratedBlueprint[];
  activeArchId: Exclude<ArchitectureId, "custom">;
  onSelectArch: (id: Exclude<ArchitectureId, "custom">) => void;
  themeMode: ThemeMode;
  highlightedSection?: SectionType | null;
  onRemoveSection: (type: SectionType) => void;
}

export function LiveBlueprintPreview({
  blueprints,
  activeArchId,
  onSelectArch,
  themeMode,
  highlightedSection = null,
  onRemoveSection,
}: LiveBlueprintPreviewProps) {
  const activeBlueprint =
    blueprints.find((bp) => bp.id === activeArchId) ?? blueprints[0];

  if (!activeBlueprint) return null;

  const isDark = themeMode === "dark";

  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-7 lg:px-10">
      {/* Concentric Bezel Display Frame (outer 18px = inner 12px + 6px padding) */}
      <div className="flex h-[548px] w-full max-w-[520px] flex-col rounded-[18px] border border-[var(--color-border-hairline)] bg-[var(--dash-card-bg)] p-1.5 shadow-[0_32px_72px_-32px_rgba(0,0,0,0.65)]">
        <div
          tabIndex={0}
          role="region"
          aria-label={`Architectural blueprint for ${activeBlueprint.name}`}
          className="bp-no-scrollbar relative flex-1 overflow-y-auto overscroll-contain rounded-[12px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-heading)]"
          style={{
            backgroundColor: isDark ? "#0b0b0d" : "#fafafa",
          }}
        >
          <BlueprintArtboard
            blueprint={activeBlueprint}
            themeMode={themeMode}
            highlightedSection={highlightedSection}
            interactive
            onRemoveSection={onRemoveSection}
          />

          {/* Soft bottom fade hinting scrollable sections below */}
          <div
            aria-hidden="true"
            className="pointer-events-none sticky inset-x-0 bottom-0 h-12"
            style={{
              background: isDark
                ? "linear-gradient(to top, rgba(11,11,13,0.92) 0%, transparent 100%)"
                : "linear-gradient(to top, rgba(250,250,250,0.92) 0%, transparent 100%)",
            }}
          />
        </div>
      </div>

      {/* Monochrome Architecture Switcher Below Stage */}
      <div
        className="mt-4 flex items-center gap-1"
        role="group"
        aria-label="Preview layout style"
      >
        {blueprints.map((bp) => {
          const active = bp.id === activeBlueprint.id;
          return (
            <button
              key={bp.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectArch(bp.id)}
              className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-ui)] active:scale-[0.97] ${
                active
                  ? "bg-[var(--dash-pill-bg)] text-[var(--color-text-heading)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-heading)]"
              }`}
            >
              {bp.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
