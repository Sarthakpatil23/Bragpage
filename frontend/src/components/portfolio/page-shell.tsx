import React from "react";
import { cn } from "@/lib/cn";
import {
  normalizePortfolioLayout,
  type BackdropStyle,
  type ColumnWidth,
  type DividerStyle,
  type FrameStyle,
  type PortfolioLayout,
  type PortfolioTheme,
} from "@/types/portfolio";

export const COLUMN_WIDTH_OPTIONS: ReadonlyArray<{
  id: ColumnWidth;
  label: string;
  px: number;
}> = [
  { id: "narrow", label: "Narrow · 680px", px: 680 },
  { id: "standard", label: "Standard · 740px", px: 740 },
  { id: "wide", label: "Wide · 800px", px: 800 },
];

export const FRAME_STYLE_OPTIONS: ReadonlyArray<{
  id: FrameStyle;
  label: string;
  description: string;
}> = [
  {
    id: "open",
    label: "Open Minimal",
    description: "Seamless open margins with zero chrome",
  },
  {
    id: "rails",
    label: "Guide Rails",
    description: "Vertical framing rails spanning top to bottom",
  },
  {
    id: "bordered",
    label: "Framed Card",
    description: "Contained rounded column over side margins",
  },
];

export const DIVIDER_STYLE_OPTIONS: ReadonlyArray<{
  id: DividerStyle;
  label: string;
  description: string;
}> = [
  { id: "space", label: "Whitespace", description: "Clean vertical rhythm" },
  { id: "line", label: "Hairline", description: "Subtle horizontal rule" },
  {
    id: "hatched",
    label: "Hatched Band",
    description: "Diagonal editorial divider strip",
  },
];

export const BACKDROP_STYLE_OPTIONS: ReadonlyArray<{
  id: BackdropStyle;
  label: string;
  description: string;
}> = [
  { id: "solid", label: "Solid", description: "Pure uncluttered canvas" },
  { id: "dots", label: "Dot Matrix", description: "Subtle architectural dots" },
  { id: "grid", label: "Drafting Grid", description: "Fine hairline grid" },
  { id: "crosshatch", label: "Crosshatch", description: "Diagonal etched lines" },
  { id: "grain-glow", label: "Ambient Glow", description: "Soft accent aura + grain" },
  {
    id: "dither-night",
    label: "Dither Night",
    description: "Atmospheric pixel-dithered side margins",
  },
];

export interface SectionDividerProps {
  style: DividerStyle;
  className?: string;
}

export function SectionDivider({ style, className }: SectionDividerProps) {
  if (style === "hatched") {
    return (
      <div
        role="separator"
        aria-hidden="true"
        className={cn("bp-divider-hatched", className)}
      />
    );
  }
  if (style === "line") {
    return (
      <hr
        aria-hidden="true"
        className={cn("bp-divider-line border-0", className)}
      />
    );
  }
  return <div aria-hidden="true" className={cn("bp-divider-space", className)} />;
}

export interface PageShellProps {
  theme: PortfolioTheme;
  layout?: Partial<PortfolioLayout> | null;
  hasFloatingDock?: boolean;
  className?: string;
  columnClassName?: string;
  /** Optional slot rendered outside vertical flow (e.g. sticky floating bottom dock) */
  overlayChrome?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Pure, export-ready centered-column portfolio shell.
 * Enforces Bragpage's strict 1D vertical centered column contract (~680-800px)
 * with independent light/dark color-scheme, container queries, column rails,
 * and 6 pure-CSS ambient margin backdrops.
 */
export function PageShell({
  theme,
  layout,
  hasFloatingDock = false,
  className,
  columnClassName,
  overlayChrome,
  children,
}: PageShellProps) {
  const resolved = normalizePortfolioLayout(layout);

  return (
    <div
      className={cn("bp-shell", className)}
      data-mode={theme.mode}
      data-width={resolved.columnWidth}
      data-frame={resolved.frameStyle}
      data-backdrop={resolved.backdropStyle}
      data-divider={resolved.dividerStyle}
      data-font={theme.fontFamily || "inter"}
      data-has-dock={hasFloatingDock ? "true" : "false"}
      style={
        {
          "--bp-accent": theme.accentColor || "#6366f1",
        } as React.CSSProperties
      }
    >
      <div className="bp-shell-outer min-h-full">
        <div
          className={cn(
            "bp-shell-column flex flex-col py-6 sm:py-8",
            columnClassName
          )}
        >
          {children}
        </div>
      </div>
      {overlayChrome}
    </div>
  );
}
