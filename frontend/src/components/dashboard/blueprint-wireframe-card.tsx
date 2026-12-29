"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";
import { PortfolioRenderer } from "@/components/renderer/portfolio-renderer";
import type { GeneratedBlueprint } from "@/lib/architecture-generator";
import type { ThemeMode } from "@/types/portfolio";

const CARD_VIRTUAL_WIDTH = 900;

export interface BlueprintWireframeCardProps {
  blueprint: GeneratedBlueprint;
  selected: boolean;
  onSelect: () => void;
  themeMode: ThemeMode;
  accentColor: string;
  displayName: string;
}

export function BlueprintWireframeCard({
  blueprint,
  selected,
  onSelect,
  themeMode,
  accentColor,
  displayName,
}: BlueprintWireframeCardProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.34);

  const previewDoc = useMemo(
    () =>
      blueprint.buildPreviewDocument({
        title: `${displayName} Portfolio`,
        mode: themeMode,
        accentColor,
        brandLabel: displayName,
      }),
    [blueprint, displayName, themeMode, accentColor]
  );

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0) {
        setScale(el.clientWidth / CARD_VIRTUAL_WIDTH);
      }
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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

      {/* Real Scaled Miniature Portfolio Preview */}
      <div
        ref={stageRef}
        className="relative h-[280px] w-full overflow-hidden border-b border-[var(--color-border-hairline)]"
        style={{
          backgroundColor: isDark ? "#0b0b0d" : "#fafafa",
        }}
      >
        <div
          className="pointer-events-none select-none"
          style={{
            width: `${CARD_VIRTUAL_WIDTH}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <PortfolioRenderer document={previewDoc} mode="editor" />
        </div>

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
