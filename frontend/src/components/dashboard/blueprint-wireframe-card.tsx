"use client";

import React from "react";
import { Check } from "lucide-react";
import { BlueprintArtboard } from "@/components/dashboard/blueprint-artboard";
import type { GeneratedBlueprint } from "@/lib/architecture-generator";
import type { ThemeMode } from "@/types/portfolio";

export interface BlueprintWireframeCardProps {
  blueprint: GeneratedBlueprint;
  selected: boolean;
  onSelect: () => void;
  themeMode: ThemeMode;
}

export function BlueprintWireframeCard({
  blueprint,
  selected,
  onSelect,
  themeMode,
}: BlueprintWireframeCardProps) {
  const isDark = themeMode === "dark";

  return (
    <label
      className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-[14px] border bg-[var(--dash-card-bg)] text-start transition-[border-color,transform] duration-150 ease-[var(--ease-out-ui)] active:scale-[0.99] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--color-text-heading)] ${
        selected
          ? "border-[var(--color-text-heading)]"
          : "border-[var(--color-border-hairline)] hover:border-[var(--ed-border-strong)]"
      }`}
    >
      <input
        type="radio"
        name="architecture-blueprint"
        value={blueprint.id}
        checked={selected}
        onChange={onSelect}
        className="sr-only"
      />

      {/* Precision Miniature Architectural Blueprint */}
      <div
        className="relative h-[276px] w-full overflow-hidden border-b border-[var(--color-border-hairline)]"
        style={{
          backgroundColor: isDark ? "#0b0b0d" : "#fafafa",
        }}
      >
        <BlueprintArtboard
          blueprint={blueprint}
          themeMode={themeMode}
          compact
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
          style={{
            background: isDark
              ? "linear-gradient(to top, rgba(11,11,13,0.92) 0%, transparent 100%)"
              : "linear-gradient(to top, rgba(250,250,250,0.92) 0%, transparent 100%)",
          }}
        />
      </div>

      {/* Minimal Card Caption — Title, 1-line Subtitle, Quiet Check */}
      <div className="flex items-center justify-between gap-3 px-4 py-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-[14px] font-semibold tracking-[-0.01em] text-[var(--color-text-heading)]">
              {blueprint.name}
            </h3>
            {blueprint.recommended && (
              <span className="shrink-0 text-[11px] font-medium text-[var(--color-text-muted)]">
                · Recommended
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-[12px] text-[var(--color-text-muted)]">
            {blueprint.tagline}
          </p>
        </div>

        <span
          aria-hidden="true"
          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
            selected
              ? "border-[var(--color-text-heading)] bg-[var(--color-text-heading)] text-[var(--color-bg-page)]"
              : "border-[var(--ed-border-strong)] text-transparent"
          }`}
        >
          <Check className="h-3 w-3" strokeWidth={2.5} />
        </span>
      </div>
    </label>
  );
}
