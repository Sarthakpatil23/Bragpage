"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Eye,
  Loader2,
  Moon,
  Sun,
} from "lucide-react";
import { ThemeMode } from "@/lib/portfolios";
import { VINIT_DEVELOPER_PRESET } from "@/templates/vinit-developer";
import { useDashboard } from "./dashboard-provider";
import { PortfolioPreviewThumb } from "./portfolio-preview-thumb";

const VINIT_TEMPLATE = {
  id: "vinit-developer" as const,
  name: "Minimal Developer",
  accent: "#4338ca",
  keywords: [
    "minimal",
    "developer",
    "vinit",
    "github",
    "heatmap",
    "projects",
    "blogs",
    "achievements",
    "tech stack",
  ],
};

export function TemplatesView() {
  const router = useRouter();
  const { user, searchQuery, setSearchQuery, handleCreatePortfolio } =
    useDashboard();
  const [previewMode, setPreviewMode] = useState<ThemeMode>("dark");
  const [cloning, setCloning] = useState(false);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchesSearch =
    !trimmedQuery ||
    VINIT_TEMPLATE.name.toLowerCase().includes(trimmedQuery) ||
    VINIT_TEMPLATE.keywords.some((kw) => kw.includes(trimmedQuery));

  const handleUseTemplate = async () => {
    setCloning(true);
    try {
      const created = await handleCreatePortfolio({
        title: `${user.display_name || user.username}'s Portfolio`,
        theme_mode: previewMode,
        accent_color: VINIT_TEMPLATE.accent,
        theme_preset: VINIT_TEMPLATE.id,
      });
      router.push(`/editor/${created.id}`);
    } finally {
      setCloning(false);
    }
  };

  return (
    <div className="flex min-h-full flex-col">
      {/* Figma-style Sticky Header — Matches Drafts / My Portfolios */}
      <header className="sticky top-13 z-20 flex h-14 items-center justify-between gap-3 border-b border-[var(--color-border-hairline)] bg-[var(--dash-canvas-bg)]/90 px-5 backdrop-blur-md sm:px-7 lg:top-0">
        <div className="flex min-w-0 items-center gap-2.5">
          <h1 className="truncate text-[17px] font-bold tracking-[-0.02em] text-[var(--color-text-heading)]">
            Templates
          </h1>
          <span className="rounded-full bg-[var(--dash-pill-bg)] px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-[var(--color-text-muted)]">
            {matchesSearch ? 1 : 0}
          </span>
        </div>

        <button
          type="button"
          disabled={cloning}
          onClick={handleUseTemplate}
          className="bp-btn-primary bp-btn-sm shrink-0"
        >
          {cloning ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Creating…</span>
            </>
          ) : (
            <>
              <span>Use template</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          )}
        </button>
      </header>

      <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-6 sm:px-7">
        {/* Sub-Toolbar matching Drafts */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {trimmedQuery ? (
              <>
                <span className="text-[13px] font-medium text-[var(--color-text-secondary)]">
                  Results for &ldquo;{searchQuery.trim()}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="bp-btn-secondary bp-btn-xs"
                >
                  Clear search
                </button>
              </>
            ) : (
              <h2 className="text-[13px] font-semibold text-[var(--color-text-muted)]">
                Starter templates · Hover to preview
              </h2>
            )}
          </div>
        </div>

        {!matchesSearch ? (
          <div className="flex flex-col items-center justify-center rounded-[14px] border border-dashed border-[var(--dash-card-border)] bg-[var(--color-bg-surface)]/50 px-6 py-12 text-center">
            <p className="text-[14px] font-semibold text-[var(--color-text-heading)]">
              No templates match &ldquo;{searchQuery.trim()}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="bp-btn-secondary bp-btn-sm mt-4"
            >
              Clear search
            </button>
          </div>
        ) : (
          /* Frameless Gallery Grid matching My Portfolios / Drafts footprint */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            <article className="group relative flex flex-col">
              <PortfolioPreviewThumb
                presetData={VINIT_DEVELOPER_PRESET}
                themeMode={previewMode}
                href="/editor/preview"
                ariaLabel="Preview Minimal Developer template in Studio"
                hoverLabel="Open preview"
              />

              {/* Clean Frameless Action Strip */}
              <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewMode((prev) =>
                      prev === "dark" ? "light" : "dark"
                    )
                  }
                  aria-label={
                    previewMode === "dark"
                      ? "Switch template preview to light mode"
                      : "Switch template preview to dark mode"
                  }
                  className="bp-btn-secondary bp-btn-xs shrink-0"
                >
                  {previewMode === "dark" ? (
                    <>
                      <Sun className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>Light</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>Dark</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  <Link
                    href="/editor/preview"
                    className="bp-btn-secondary bp-btn-xs"
                  >
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Preview</span>
                  </Link>
                  <button
                    type="button"
                    disabled={cloning}
                    onClick={handleUseTemplate}
                    className="bp-btn-primary bp-btn-xs"
                  >
                    {cloning ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>Creating…</span>
                      </>
                    ) : (
                      <>
                        <span>Use</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          </div>
        )}
      </div>
    </div>
  );
}
