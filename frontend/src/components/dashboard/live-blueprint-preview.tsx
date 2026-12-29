"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { PortfolioRenderer } from "@/components/renderer/portfolio-renderer";
import type { GeneratedBlueprint } from "@/lib/architecture-generator";
import type { ArchitectureId, ThemeMode } from "@/types/portfolio";

const VIRTUAL_WIDTH = 900;

export interface LiveBlueprintPreviewProps {
  blueprints: GeneratedBlueprint[];
  activeArchId: Exclude<ArchitectureId, "custom">;
  onSelectArch: (id: Exclude<ArchitectureId, "custom">) => void;
  themeMode: ThemeMode;
  accentColor: string;
  displayName: string;
}

export function LiveBlueprintPreview({
  blueprints,
  activeArchId,
  onSelectArch,
  themeMode,
  accentColor,
  displayName,
}: LiveBlueprintPreviewProps) {
  const activeBlueprint =
    blueprints.find((bp) => bp.id === activeArchId) ?? blueprints[0];

  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.56);
  const [contentHeight, setContentHeight] = useState(960);

  const previewDoc = useMemo(() => {
    if (!activeBlueprint) return null;
    return activeBlueprint.buildPreviewDocument({
      title: `${displayName} Portfolio`,
      mode: themeMode,
      accentColor,
      brandLabel: displayName,
    });
  }, [activeBlueprint, displayName, themeMode, accentColor]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport) return;

    const measure = () => {
      const width = viewport.clientWidth;
      if (width > 0) {
        setScale(width / VIRTUAL_WIDTH);
      }
      if (content) {
        setContentHeight(Math.max(content.scrollHeight, 840));
      }
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    if (content) ro.observe(content);
    return () => ro.disconnect();
  }, [previewDoc]);

  if (!activeBlueprint || !previewDoc) return null;

  const isDark = themeMode === "dark";
  const scaledHeight = Math.round(contentHeight * scale);

  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-7 lg:px-10">
      {/* Concentric Bezel Stage (outer 18px = inner 12px + 6px padding) */}
      <div className="flex h-[540px] w-full max-w-[540px] flex-col rounded-[18px] border border-[var(--color-border-hairline)] bg-[var(--dash-card-bg)] p-1.5 shadow-[0_32px_72px_-32px_rgba(0,0,0,0.65)]">
        <div
          ref={viewportRef}
          tabIndex={0}
          role="region"
          aria-label={`Live preview of ${activeBlueprint.name} layout`}
          className="bp-no-scrollbar relative flex-1 overflow-y-auto overscroll-contain rounded-[12px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text-heading)]"
          style={{
            backgroundColor: isDark ? "#0b0b0d" : "#fafafa",
          }}
        >
          {/* Scaled True-Desktop Portfolio Canvas */}
          <div
            className="pointer-events-none relative w-full overflow-hidden select-none"
            style={{ height: `${scaledHeight}px` }}
          >
            <div
              ref={contentRef}
              style={{
                width: `${VIRTUAL_WIDTH}px`,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
              }}
            >
              <PortfolioRenderer document={previewDoc} mode="editor" />
            </div>
          </div>

          {/* Soft bottom fade cue hinting scrollable portfolio content */}
          <div
            aria-hidden="true"
            className="pointer-events-none sticky inset-x-0 bottom-0 h-14"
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

      <p className="mt-1.5 text-[11.5px] text-[var(--color-text-muted)]">
        Sample preview · Opens as customizable slots in Studio
      </p>
    </div>
  );
}
