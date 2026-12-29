"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { VinitDeveloperTemplate } from "@/components/portfolio/vinit/vinit-template";
import { PortfolioRenderer } from "@/components/renderer/portfolio-renderer";
import { ThemeMode } from "@/lib/portfolios";
import {
  VinitTemplateData,
  hydrateVinitFromDocument,
} from "@/templates/vinit-developer";
import {
  isV2Document,
  type PortfolioDocument,
} from "@/types/portfolio";

const VIRTUAL_WIDTH = 860;
const VIRTUAL_HEIGHT = 538; // 16:10 aspect ratio (860 / 1.6)
const SCROLL_SPEED_PX_PER_SEC = 185;

export function getTemplatePresetLabel(preset: string): string {
  switch (preset) {
    case "open-builder":
      return "Open Builder";
    case "clean-career":
      return "Clean Career";
    case "editorial-rails":
      return "Editorial Rails";
    case "custom":
      return "Custom Canvas";
    case "vinit-developer":
    case "minimal-dark":
    case "minimal-light":
      return "Minimal Developer";
    default:
      return "Minimal Developer";
  }
}

export interface PortfolioPreviewStageProps {
  children: React.ReactNode;
  themeMode: ThemeMode;
  href?: string;
  ariaLabel?: string;
  isPublished?: boolean;
  showStatusBadge?: boolean;
  hoverLabel?: string;
  className?: string;
}

/**
 * Universal 16:10 live portfolio preview viewport.
 * Renders any portfolio template at desktop width, scales it cleanly via
 * ResizeObserver, and smoothly scrolls through the entire page on pointer hover.
 */
export function PortfolioPreviewStage({
  children,
  themeMode,
  href,
  ariaLabel,
  isPublished,
  showStatusBadge = false,
  hoverLabel,
  className = "",
}: PortfolioPreviewStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  const [maxScrollPx, setMaxScrollPx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container) return;

    const measure = () => {
      const width = container.clientWidth;
      if (width > 0) {
        setScale(width / VIRTUAL_WIDTH);
      }
      if (content) {
        const fullHeight = content.scrollHeight;
        setMaxScrollPx(Math.max(0, fullHeight - VIRTUAL_HEIGHT));
      }
    };

    measure();

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    if (content) ro.observe(content);
    return () => ro.disconnect();
  }, [children]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(hover: hover)").matches
    ) {
      return;
    }
    setIsHovered(true);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
  };

  const isDark = themeMode === "dark";
  const scrollDurationMs = Math.min(
    18000,
    Math.max(4000, Math.round((maxScrollPx / SCROLL_SPEED_PX_PER_SEC) * 1000))
  );
  const shouldScroll = isHovered && maxScrollPx > 24;

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={{
        backgroundColor: isDark ? "#0a0a0a" : "#ffffff",
      }}
      className={`ed-card ed-card-interactive relative aspect-[16/10] w-full overflow-hidden rounded-[12px] select-none ${className}`}
    >
      {/* Scaled Real Portfolio Viewport (non-interactive snapshot) */}
      <div
        aria-hidden="true"
        inert
        style={{
          width: `${VIRTUAL_WIDTH}px`,
          height: `${VIRTUAL_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
        className="pointer-events-none absolute top-0 left-0 overflow-hidden"
      >
        {/* GPU-composited universal hover-scroll track */}
        <div
          ref={contentRef}
          style={{
            transform: shouldScroll
              ? `translate3d(0, -${maxScrollPx}px, 0)`
              : "translate3d(0, 0, 0)",
            transition: shouldScroll
              ? `transform ${scrollDurationMs}ms cubic-bezier(0.25, 0.04, 0.25, 1) 160ms`
              : "transform 600ms cubic-bezier(0.22, 1, 0.36, 1) 0ms",
            willChange: isHovered ? "transform" : "auto",
          }}
        >
          {children}
        </div>
      </div>

      {/* Subtle bottom edge vignette so content crops cleanly */}
      <div
        aria-hidden="true"
        style={{
          background: isDark
            ? "linear-gradient(to top, rgba(10,10,10,0.45) 0%, rgba(10,10,10,0) 24%)"
            : "linear-gradient(to top, rgba(255,255,255,0.52) 0%, rgba(255,255,255,0) 24%)",
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Crisp 1px inset hairline frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/8 dark:ring-white/8"
      />

      {/* Clickable Sibling Link Overlay (never obscures the scrolling preview!) */}
      {href && (
        <Link
          href={href}
          aria-label={ariaLabel ?? hoverLabel ?? "Open portfolio"}
          className="absolute inset-0 z-10 rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--color-cta-solid)]"
        />
      )}

      {/* Unobtrusive Top-Right Hover Action Pill (keeps scrolling content 100% clear) */}
      {hoverLabel && (
        <div className="pointer-events-none absolute top-2.5 right-2.5 z-20">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-neutral-950/82 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md backdrop-blur-sm transition-[opacity,transform] duration-150 ease-[var(--ease-out-ui)] group-hover:scale-100 group-hover:opacity-100 motion-safe:scale-95">
            <span>{hoverLabel}</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </span>
        </div>
      )}

      {/* Status Badge */}
      {showStatusBadge && typeof isPublished === "boolean" && (
        <div className="pointer-events-none absolute right-2.5 bottom-2.5 z-20">
          {isPublished ? (
            <span className="inline-flex items-center rounded-full border border-emerald-500/35 bg-neutral-950/82 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 shadow-xs backdrop-blur-xs">
              Live
            </span>
          ) : (
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium shadow-xs backdrop-blur-xs ${
                isDark
                  ? "border-white/15 bg-neutral-950/78 text-neutral-200"
                  : "border-black/10 bg-white/88 text-neutral-700"
              }`}
            >
              Draft
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export interface PortfolioPreviewThumbProps {
  draftContent?: Record<string, unknown> | null;
  presetData?: VinitTemplateData;
  themeMode: ThemeMode;
  href?: string;
  ariaLabel?: string;
  isPublished?: boolean;
  showStatusBadge?: boolean;
  hoverLabel?: string;
  className?: string;
}

export function PortfolioPreviewThumb({
  draftContent,
  presetData,
  themeMode,
  href,
  ariaLabel,
  isPublished,
  showStatusBadge = false,
  hoverLabel,
  className = "",
}: PortfolioPreviewThumbProps) {
  const v2Doc = useMemo<PortfolioDocument | null>(() => {
    if (presetData || !isV2Document(draftContent)) return null;
    return {
      ...draftContent,
      theme: {
        ...draftContent.theme,
        mode: themeMode,
      },
    };
  }, [draftContent, presetData, themeMode]);

  const previewData = useMemo<VinitTemplateData | null>(() => {
    if (v2Doc) return null;
    const base = presetData
      ? presetData
      : hydrateVinitFromDocument(draftContent, themeMode);
    return { ...base, mode: themeMode };
  }, [v2Doc, draftContent, presetData, themeMode]);

  return (
    <PortfolioPreviewStage
      themeMode={themeMode}
      href={href}
      ariaLabel={ariaLabel}
      isPublished={isPublished}
      showStatusBadge={showStatusBadge}
      hoverLabel={hoverLabel}
      className={className}
    >
      {v2Doc ? (
        <PortfolioRenderer document={v2Doc} mode="editor" />
      ) : (
        <VinitDeveloperTemplate data={previewData!} editable={false} />
      )}
    </PortfolioPreviewStage>
  );
}
