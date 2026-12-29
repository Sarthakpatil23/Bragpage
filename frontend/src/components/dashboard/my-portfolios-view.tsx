"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowDownAZ,
  ArrowRight,
  ArrowUpRight,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Globe,
  Loader2,
  Moon,
  MoreHorizontal,
  Pencil,
  Plus,
  Sun,
  Trash2,
} from "lucide-react";
import { DropdownMenu, DropdownSelect } from "@/components/ui/dropdown";
import { PortfolioSummary, ThemeMode } from "@/lib/portfolios";
import { VINIT_DEVELOPER_PRESET } from "@/templates/vinit-developer";
import { useDashboard } from "./dashboard-provider";
import { PortfolioPreviewThumb } from "./portfolio-preview-thumb";

type SortOption = "updated" | "created" | "name";

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const minutes = Math.max(0, Math.floor(diffMs / 60000));
  if (minutes < 1) return "Edited just now";
  if (minutes < 60) return `Edited ${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Edited ${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `Edited ${days}d ago`;
  return `Edited ${new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(new Date(isoDate))}`;
}

function StatusPill({ isPublished }: { isPublished: boolean }) {
  if (isPublished) {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--color-success-tint)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-success-text)]">
        Live
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-[var(--dash-card-border)] bg-[var(--dash-pill-bg)] px-2 py-0.5 text-[11px] font-medium text-[var(--color-text-secondary)]">
      Draft
    </span>
  );
}

function CardActionsMenu({
  portfolio,
  onRename,
  onDuplicate,
  onDelete,
  onCopyUrl,
}: {
  portfolio: PortfolioSummary;
  onRename: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onCopyUrl: (portfolio: PortfolioSummary) => Promise<void>;
}) {
  return (
    <DropdownMenu
      align="end"
      minWidth={192}
      ariaLabel={`Actions for ${portfolio.title}`}
      trigger={({ ref, id, open, onClick, onKeyDown, ...aria }) => (
        <button
          ref={ref}
          id={id}
          type="button"
          onClick={onClick}
          onKeyDown={onKeyDown}
          {...aria}
          aria-label={`More actions for ${portfolio.title}`}
          className={
            open
              ? "bp-btn-dark bp-btn-icon-sm shrink-0"
              : "bp-btn-secondary bp-btn-icon-sm shrink-0"
          }
        >
          <MoreHorizontal
            className="h-3.5 w-3.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </button>
      )}
      items={[
        {
          type: "link",
          id: "open",
          label: "Open in Studio",
          href: `/editor/${portfolio.id}`,
          icon: (
            <ArrowUpRight
              className="h-3.5 w-3.5 text-[var(--color-cta-tint-text)]"
              strokeWidth={1.75}
            />
          ),
        },
        {
          id: "rename",
          label: "Rename",
          icon: <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />,
          onSelect: onRename,
        },
        {
          id: "duplicate",
          label: "Duplicate",
          icon: <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />,
          onSelect: onDuplicate,
        },
        {
          id: "copy-url",
          label: "Copy link",
          icon: <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />,
          onSelect: () => {
            void onCopyUrl(portfolio);
          },
        },
        { type: "separator", id: "sep-delete" },
        {
          id: "delete",
          label: "Delete",
          danger: true,
          icon: <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />,
          onSelect: onDelete,
        },
      ]}
    />
  );
}

export function MyPortfoliosView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const routeFilter = searchParams.get("filter");

  const {
    user,
    portfolios,
    searchQuery,
    setSearchQuery,
    openCreateModal,
    setRenameTarget,
    setDeleteTarget,
    handleCreatePortfolio,
    handleDuplicatePortfolio,
  } = useDashboard();

  const [sortBy, setSortBy] = useState<SortOption>("updated");
  const [previewModes, setPreviewModes] = useState<Record<string, ThemeMode>>({});
  const [creatingFromTemplate, setCreatingFromTemplate] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const getPreviewMode = useCallback(
    (portfolio: PortfolioSummary): ThemeMode =>
      previewModes[portfolio.id] ?? portfolio.theme_mode,
    [previewModes]
  );

  const togglePreviewMode = useCallback((portfolio: PortfolioSummary) => {
    setPreviewModes((prev) => {
      const current = prev[portfolio.id] ?? portfolio.theme_mode;
      return {
        ...prev,
        [portfolio.id]: current === "dark" ? "light" : "dark",
      };
    });
  }, []);

  const activeFilter: "all" | "drafts" | "published" =
    routeFilter === "drafts" || routeFilter === "published"
      ? routeFilter
      : "all";

  const headingTitle =
    activeFilter === "drafts"
      ? "Drafts"
      : activeFilter === "published"
        ? "Published"
        : "My Portfolios";

  const announce = useCallback((message: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(message));
  }, []);

  const handleCopyUrl = useCallback(
    async (portfolio: PortfolioSummary) => {
      try {
        await navigator.clipboard.writeText(
          `https://bragpage.dev/${portfolio.slug}`
        );
        announce(`Copied bragpage.dev/${portfolio.slug}`);
      } catch {
        announce("Unable to copy link. Check clipboard permissions.");
      }
    },
    [announce]
  );

  const handleDuplicate = useCallback(
    async (portfolio: PortfolioSummary) => {
      await handleDuplicatePortfolio(portfolio.id);
      announce(`Duplicated ${portfolio.title}`);
    },
    [handleDuplicatePortfolio, announce]
  );

  const handleUseVinitTemplate = useCallback(async () => {
    setCreatingFromTemplate(true);
    try {
      const created = await handleCreatePortfolio({
        title: "Minimal Developer",
        theme_mode: "dark",
        accent_color: "#4338ca",
        theme_preset: "vinit-developer",
      });
      router.push(`/editor/${created.id}`);
    } finally {
      setCreatingFromTemplate(false);
    }
  }, [handleCreatePortfolio, router]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  const filteredPortfolios = useMemo(() => {
    const list = portfolios.filter((p) => {
      if (activeFilter === "drafts" && p.is_published) return false;
      if (activeFilter === "published" && !p.is_published) return false;
      if (!trimmedQuery) return true;
      return (
        p.title.toLowerCase().includes(trimmedQuery) ||
        p.slug.toLowerCase().includes(trimmedQuery)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name") return a.title.localeCompare(b.title);
      if (sortBy === "created") {
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }
      return (
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      );
    });
  }, [portfolios, activeFilter, trimmedQuery, sortBy]);

  return (
    <div className="flex min-h-full flex-col">
      {/* Polite Live Region */}
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>

      {/* Figma UI3 Sticky Workspace Header — Universal Primary Button */}
      <header className="sticky top-13 z-20 flex h-14 items-center justify-between gap-3 border-b border-[var(--color-border-hairline)] bg-[var(--dash-canvas-bg)]/90 px-5 backdrop-blur-md sm:px-7 lg:top-0">
        <div className="flex min-w-0 items-center gap-2.5">
          <h1 className="truncate text-[17px] font-bold tracking-[-0.02em] text-[var(--color-text-heading)]">
            {headingTitle}
          </h1>
          <span className="rounded-full bg-[var(--dash-pill-bg)] px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-[var(--color-text-muted)]">
            {filteredPortfolios.length}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/dashboard/new"
            className="bp-btn-secondary bp-btn-sm shrink-0"
          >
            <span>Build from scratch</span>
          </Link>
          <button
            type="button"
            onClick={() => openCreateModal()}
            className="bp-btn-primary bp-btn-sm shrink-0 pl-3"
          >
            <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>New portfolio</span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-6 sm:px-7">
        {/* Sub-Toolbar: Context label + Sort + Universal View Toggle */}
        {portfolios.length > 0 && (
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
                  {activeFilter === "drafts"
                    ? "Unpublished drafts"
                    : activeFilter === "published"
                      ? "Live portfolios"
                      : "All portfolios"}
                </h2>
              )}
            </div>

            <div className="flex items-center gap-2">
              <DropdownSelect<SortOption>
                id="portfolio-sort"
                ariaLabel="Sort portfolios"
                value={sortBy}
                onChange={setSortBy}
                align="end"
                minWidth={172}
                matchTriggerWidth={false}
                options={[
                  {
                    value: "updated",
                    label: "Last modified",
                    icon: <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />,
                  },
                  {
                    value: "created",
                    label: "Newest created",
                    icon: (
                      <CalendarPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
                    ),
                  },
                  {
                    value: "name",
                    label: "Alphabetical",
                    icon: (
                      <ArrowDownAZ className="h-3.5 w-3.5" strokeWidth={1.75} />
                    ),
                  },
                ]}
              />
            </div>
          </div>
        )}

        {/* Empty State (0 portfolios) vs Filtered Empty vs Card Grid */}
        {portfolios.length === 0 ? (
          <section
            aria-labelledby="first-portfolio-heading"
            className="ed-card group mx-auto mt-2 grid max-w-[920px] grid-cols-1 gap-6 rounded-[14px] p-4 sm:p-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center"
          >
            <PortfolioPreviewThumb
              presetData={VINIT_DEVELOPER_PRESET}
              themeMode="dark"
              href="/editor/preview"
              ariaLabel="Preview Minimal Developer template"
              hoverLabel="Preview"
              className="rounded-[10px] border"
            />

            <div className="flex min-w-0 flex-col justify-between px-1">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-success-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-success-text)]">
                  <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Ready to customize</span>
                </span>
                <h2
                  id="first-portfolio-heading"
                  className="mt-3 text-[20px] font-bold leading-[1.2] tracking-[-0.02em] text-[var(--color-text-heading)]"
                >
                  Create your first portfolio
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[var(--color-text-secondary)] text-pretty">
                  Start with Vinit&apos;s Minimal Developer template—complete
                  with a live GitHub heatmap, project cards, writing list, and
                  direct on-canvas editing—and publish to{" "}
                  <span className="font-mono text-[12.5px] text-[var(--color-text-heading)]">
                    bragpage.dev/{user.username}
                  </span>
                  .
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-[var(--color-border-hairline)] pt-4">
                <button
                  type="button"
                  disabled={creatingFromTemplate}
                  onClick={handleUseVinitTemplate}
                  className="bp-btn-primary bp-btn-sm"
                >
                  {creatingFromTemplate ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>Creating…</span>
                    </>
                  ) : (
                    <>
                      <span>Use Minimal Developer</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  )}
                </button>

                <Link
                  href="/editor/preview"
                  className="bp-btn-secondary bp-btn-sm"
                >
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Preview</span>
                </Link>

                <Link
                  href="/dashboard/new"
                  className="bp-btn-secondary bp-btn-sm"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Build from scratch</span>
                </Link>
              </div>
            </div>
          </section>
        ) : filteredPortfolios.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[14px] border border-dashed border-[var(--dash-card-border)] bg-[var(--color-bg-surface)]/50 px-6 py-14 text-center">
            <p className="text-[15px] font-semibold text-[var(--color-text-heading)]">
              {trimmedQuery
                ? `No portfolios match “${searchQuery.trim()}”`
                : activeFilter === "published"
                  ? "No published portfolios yet"
                  : "No drafts right now"}
            </p>
            <p className="mt-1.5 max-w-[380px] text-[13.5px] leading-[1.5] text-[var(--color-text-muted)] text-pretty">
              {trimmedQuery
                ? "Try searching a different title or slug, or clear your search."
                : activeFilter === "published"
                  ? "Open any draft in Studio and click Publish to make it live."
                  : "All your portfolios are currently published."}
            </p>
            <div className="mt-5 flex items-center gap-2">
              {trimmedQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="bp-btn-secondary bp-btn-sm"
                >
                  Clear search
                </button>
              ) : (
                <Link href="/dashboard" className="bp-btn-secondary bp-btn-sm">
                  View all portfolios
                </Link>
              )}
            </div>
          </div>
        ) : (
          /* Frameless Gallery Grid with Live Hover-Scrolling Portfolio Previews */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filteredPortfolios.map((portfolio) => {
              const currentMode = getPreviewMode(portfolio);
              return (
                <article
                  key={portfolio.id}
                  className="group relative flex flex-col"
                >
                  <PortfolioPreviewThumb
                    draftContent={portfolio.draft_content}
                    themeMode={currentMode}
                    href={`/editor/${portfolio.id}`}
                    ariaLabel={`Open ${portfolio.title} in Studio`}
                    hoverLabel="Open in Studio"
                  />

                  {/* Minimal Frameless Meta Row with Dark/Light Preview Toggle */}
                  <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
                    <div className="flex min-w-0 items-center gap-2 text-[12px] text-[var(--color-text-muted)]">
                      <StatusPill isPublished={portfolio.is_published} />
                      <span className="truncate tabular-nums">
                        {formatRelativeTime(portfolio.updated_at)}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => togglePreviewMode(portfolio)}
                        aria-label={
                          currentMode === "dark"
                            ? `Preview ${portfolio.title} in light mode`
                            : `Preview ${portfolio.title} in dark mode`
                        }
                        title={
                          currentMode === "dark"
                            ? "Preview light mode"
                            : "Preview dark mode"
                        }
                        className="bp-btn-secondary bp-btn-icon-sm shrink-0"
                      >
                        {currentMode === "dark" ? (
                          <Sun className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        ) : (
                          <Moon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        )}
                      </button>

                      <CardActionsMenu
                        portfolio={portfolio}
                        onRename={() => setRenameTarget(portfolio)}
                        onDuplicate={() => handleDuplicate(portfolio)}
                        onDelete={() => setDeleteTarget(portfolio)}
                        onCopyUrl={handleCopyUrl}
                      />
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Baseline-Matched Quick "+" Card at end of grid */}
            {activeFilter === "all" && !trimmedQuery && (
              <div className="flex flex-col">
                <div className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-3 rounded-[12px] border border-dashed border-[var(--dash-card-border)] bg-transparent p-6 text-center">
                  <button
                    type="button"
                    onClick={() => openCreateModal()}
                    className="bp-btn-secondary bp-btn-sm"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    <span>New portfolio</span>
                  </button>
                  <p className="text-[12px] text-[var(--color-text-muted)]">
                    Start from scratch or pick a template
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
